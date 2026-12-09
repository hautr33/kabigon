-- Mã quà anh (giver) tạo online, bé (recipient) đổi một lần. Apply after 202612070001_farm_visits.sql.
-- Chỉ lưu hash SHA-256 của mã (cùng cách băm với src/themes/03-nong-trai/giftCode.ts), không lưu mã gốc.
-- Trần quà phải khớp GIFT_LIMITS trong src/themes/03-nong-trai/data.ts.
begin;

create table if not exists kabigon_social.gift_codes (
    hash text primary key check (hash ~ '^[0-9a-f]{64}$'),
    created_by uuid not null references auth.users(id) on delete cascade,
    reward jsonb not null,
    note text not null default '' check (char_length(note) <= 280),
    created_at timestamptz not null default now(),
    redeemed_by uuid references auth.users(id) on delete set null,
    redeemed_at timestamptz,
    check (octet_length(reward::text) <= 2048)
);
create index if not exists kabigon_gift_codes_by_creator
    on kabigon_social.gift_codes (created_by, created_at desc);

alter table kabigon_social.gift_codes enable row level security;
revoke all on kabigon_social.gift_codes from public, anon, authenticated;

create or replace function kabigon_social.has_role(p_role text)
returns boolean
language sql stable
set search_path = ''
as $$
    select exists (
        select 1 from auth.users
        where id = auth.uid() and raw_app_meta_data ->> 'kabigon_role' = p_role
    )
$$;

-- Số nguyên 1..cap (jsonb number, không có phần thập phân).
create or replace function kabigon_social.valid_amount(p jsonb, p_cap integer)
returns boolean
language sql immutable
set search_path = ''
as $$
    select p is null or (
        jsonb_typeof(p) = 'number' and p::text ~ '^[0-9]{1,6}$'
        and (p::text)::integer between 1 and p_cap
    )
$$;

-- { cây: số } với tối đa 40 loại, mỗi loại 1..99. Tên loại do game lọc lại theo danh sách cây / nông sản.
create or replace function kabigon_social.valid_bag(p jsonb)
returns boolean
language sql immutable
set search_path = ''
as $$
    select p is null or (
        jsonb_typeof(p) = 'object'
        and (select count(*) from jsonb_object_keys(p)) <= 40
        and not exists (
            select 1 from jsonb_each(p) e
            where e.key !~ '^[a-z]{1,24}$' or not kabigon_social.valid_amount(e.value, 99)
        )
    )
$$;

create or replace function kabigon_social.valid_gift_reward(p jsonb)
returns boolean
language sql immutable
set search_path = ''
as $$
    select jsonb_typeof(p) = 'object'
       and p <> '{}'::jsonb
       and not exists (
           select 1 from jsonb_object_keys(p) k
           where k not in ('coins', 'hearts', 'fertilizer', 'seeds', 'items')
       )
       and kabigon_social.valid_amount(p -> 'coins', 5000)
       and kabigon_social.valid_amount(p -> 'hearts', 50)
       and kabigon_social.valid_amount(p -> 'fertilizer', 50)
       and kabigon_social.valid_bag(p -> 'seeds')
       and kabigon_social.valid_bag(p -> 'items')
$$;

create or replace function public.kabigon_create_gift_code(p_hash text, p_reward jsonb, p_note text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
    if not kabigon_social.has_role('giver') then
        raise exception 'Giver role required' using errcode = '42501';
    end if;
    if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
        raise exception 'Invalid gift code hash' using errcode = '22023';
    end if;
    if p_reward is null or not kabigon_social.valid_gift_reward(p_reward) then
        raise exception 'Invalid gift reward' using errcode = '22023';
    end if;
    insert into kabigon_social.gift_codes(hash, created_by, reward, note)
    values (p_hash, auth.uid(), p_reward, left(coalesce(p_note, ''), 280));
end;
$$;

create or replace function public.kabigon_list_gift_codes()
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
begin
    if not kabigon_social.has_role('giver') then
        raise exception 'Giver role required' using errcode = '42501';
    end if;
    return coalesce((
        select jsonb_agg(jsonb_build_object(
            'hash', c.hash, 'reward', c.reward, 'note', c.note,
            'createdAt', c.created_at, 'redeemedAt', c.redeemed_at
        ) order by c.created_at desc)
        from (
            select * from kabigon_social.gift_codes
            where created_by = auth.uid()
            order by created_at desc limit 100
        ) c
    ), '[]'::jsonb);
end;
$$;

create or replace function public.kabigon_delete_gift_code(p_hash text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
    if not kabigon_social.has_role('giver') then
        raise exception 'Giver role required' using errcode = '42501';
    end if;
    delete from kabigon_social.gift_codes
    where hash = p_hash and created_by = auth.uid() and redeemed_at is null;
end;
$$;

-- Đổi mã: lần đầu đánh dấu đã dùng; cùng bé đổi lại (mất mạng giữa chừng) vẫn trả về quà,
-- game tự bỏ qua nếu bản lưu đã có mã này. Sai mã / người khác đã đổi → null.
create or replace function public.kabigon_redeem_gift_code(p_hash text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
    v_row kabigon_social.gift_codes;
begin
    if not kabigon_social.has_role('recipient') then
        raise exception 'Recipient role required' using errcode = '42501';
    end if;
    update kabigon_social.gift_codes
    set redeemed_by = auth.uid(), redeemed_at = now()
    where hash = p_hash and redeemed_at is null
    returning * into v_row;
    if not found then
        select * into v_row from kabigon_social.gift_codes
        where hash = p_hash and redeemed_by = auth.uid();
        if not found then return null; end if;
    end if;
    return jsonb_build_object('reward', v_row.reward, 'note', v_row.note);
end;
$$;

revoke all on function kabigon_social.has_role(text) from public, anon, authenticated;
revoke all on function kabigon_social.valid_amount(jsonb, integer) from public, anon, authenticated;
revoke all on function kabigon_social.valid_bag(jsonb) from public, anon, authenticated;
revoke all on function kabigon_social.valid_gift_reward(jsonb) from public, anon, authenticated;
revoke all on function public.kabigon_create_gift_code(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.kabigon_list_gift_codes() from public, anon, authenticated;
revoke all on function public.kabigon_delete_gift_code(text) from public, anon, authenticated;
revoke all on function public.kabigon_redeem_gift_code(text) from public, anon, authenticated;
grant execute on function public.kabigon_create_gift_code(text, jsonb, text) to authenticated;
grant execute on function public.kabigon_list_gift_codes() to authenticated;
grant execute on function public.kabigon_delete_gift_code(text) to authenticated;
grant execute on function public.kabigon_redeem_gift_code(text) to authenticated;

commit;
