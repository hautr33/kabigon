-- Apply after public.farm_saves exists. These tables are private to the RPCs below.
begin;

create schema if not exists kabigon_social;
revoke all on schema kabigon_social from public, anon, authenticated;

create table if not exists kabigon_social.visits (
    recipient_id uuid primary key references auth.users(id) on delete cascade,
    giver_id uuid not null unique references auth.users(id) on delete cascade,
    invited_at timestamptz not null default now(),
    snapshot_revision integer not null default 0,
    snapshot jsonb not null,
    check (recipient_id <> giver_id),
    check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 32768)
);

create table if not exists kabigon_social.requests (
    id uuid primary key,
    recipient_id uuid not null references kabigon_social.visits(recipient_id) on delete cascade,
    kind text not null check (kind in ('coins', 'hearts', 'fertilizer', 'radish', 'carrot', 'rice', 'corn')),
    note text not null default '' check (char_length(note) <= 280),
    created_at timestamptz not null default now(),
    sent_at timestamptz
);

create unique index if not exists kabigon_one_open_request
    on kabigon_social.requests (recipient_id, kind) where sent_at is null;
create index if not exists kabigon_requests_by_recipient
    on kabigon_social.requests (recipient_id, created_at desc);

alter table kabigon_social.visits enable row level security;
alter table kabigon_social.requests enable row level security;
revoke all on all tables in schema kabigon_social from public, anon, authenticated;

-- Return a pair only while both accounts keep their assigned roles.
create or replace function kabigon_social.current_visit()
returns setof kabigon_social.visits
language sql stable
set search_path = ''
as $$
    select v.*
    from kabigon_social.visits v
    join auth.users r on r.id = v.recipient_id
    join auth.users g on g.id = v.giver_id
    where auth.uid() in (v.recipient_id, v.giver_id)
      and r.raw_app_meta_data ->> 'kabigon_role' = 'recipient'
      and g.raw_app_meta_data ->> 'kabigon_role' = 'giver'
$$;

create or replace function public.kabigon_invite_visit(p_snapshot jsonb)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
    v_recipient uuid := auth.uid();
    v_givers uuid[];
begin
    if not exists (
        select 1 from auth.users where id = v_recipient
          and raw_app_meta_data ->> 'kabigon_role' = 'recipient'
    ) then raise exception 'Recipient role required' using errcode = '42501'; end if;

    select array_agg(id) into v_givers
    from auth.users where raw_app_meta_data ->> 'kabigon_role' = 'giver';
    if coalesce(cardinality(v_givers), 0) <> 1 then
        raise exception 'Exactly one giver account must be configured' using errcode = '22023';
    end if;
    if p_snapshot is null or p_snapshot ->> 'kind' is distinct from 'kabigon-farm-visit'
        or p_snapshot ->> 'version' is distinct from '1' then
        raise exception 'Invalid visit snapshot' using errcode = '22023';
    end if;

    insert into kabigon_social.visits(recipient_id, giver_id, snapshot, snapshot_revision)
    values (v_recipient, v_givers[1], p_snapshot, coalesce((
        select s.revision from public.farm_saves s where s.user_id = v_recipient
    ), 0))
    on conflict (recipient_id) do update set snapshot = excluded.snapshot, snapshot_revision = excluded.snapshot_revision
        where visits.giver_id = excluded.giver_id;
    if not found then raise exception 'Visit already has a different giver' using errcode = '42501'; end if;
end;
$$;

create or replace function public.kabigon_visit_status()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
    select coalesce((
        select jsonb_build_object(
            'invitedAt', v.invited_at,
            'requests', coalesce((
                select jsonb_agg(jsonb_build_object(
                    'id', r.id, 'kind', r.kind, 'note', r.note,
                    'createdAt', r.created_at, 'sentAt', r.sent_at
                ) order by r.created_at desc, r.id)
                from kabigon_social.requests r where r.recipient_id = v.recipient_id
            ), '[]'::jsonb)
        )
        from kabigon_social.current_visit() v
    ), jsonb_build_object('invitedAt', null, 'requests', '[]'::jsonb))
$$;

create or replace function public.kabigon_open_visit()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
    -- The game writes a public-to-this-pair projection, separate from letters, gifts and progress.
    select case
        when s.revision > v.snapshot_revision
         and s.save -> 'visit' ->> 'kind' = 'kabigon-farm-visit'
         and octet_length((s.save -> 'visit')::text) <= 32768
        then s.save -> 'visit' else v.snapshot end
    from kabigon_social.current_visit() v
    left join public.farm_saves s on s.user_id = v.recipient_id
    where v.giver_id = auth.uid()
$$;

create or replace function public.kabigon_request_gift(p_id uuid, p_kind text, p_note text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
    v_recipient uuid := auth.uid();
begin
    if not exists (select 1 from kabigon_social.current_visit() v where v.recipient_id = v_recipient) then
        raise exception 'Recipient invitation required' using errcode = '42501';
    end if;
    insert into kabigon_social.requests(id, recipient_id, kind, note)
    values (p_id, v_recipient, p_kind, coalesce(p_note, ''))
    on conflict do nothing;
end;
$$;

create or replace function public.kabigon_send_gift(p_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
    update kabigon_social.requests r set sent_at = now()
    from kabigon_social.current_visit() v
    where v.giver_id = auth.uid() and r.recipient_id = v.recipient_id
      and r.id = p_id and r.sent_at is null;
    if not found and not exists (
        select 1 from kabigon_social.requests r
        join kabigon_social.current_visit() v on v.recipient_id = r.recipient_id
        where v.giver_id = auth.uid() and r.id = p_id and r.sent_at is not null
    ) then raise exception 'Gift request not available' using errcode = '42501'; end if;
end;
$$;

revoke all on function kabigon_social.current_visit() from public, anon, authenticated;
revoke all on function public.kabigon_invite_visit(jsonb) from public, anon, authenticated;
revoke all on function public.kabigon_visit_status() from public, anon, authenticated;
revoke all on function public.kabigon_open_visit() from public, anon, authenticated;
revoke all on function public.kabigon_request_gift(uuid,text,text) from public, anon, authenticated;
revoke all on function public.kabigon_send_gift(uuid) from public, anon, authenticated;
grant execute on function public.kabigon_invite_visit(jsonb) to authenticated;
grant execute on function public.kabigon_visit_status() to authenticated;
grant execute on function public.kabigon_open_visit() to authenticated;
grant execute on function public.kabigon_request_gift(uuid,text,text) to authenticated;
grant execute on function public.kabigon_send_gift(uuid) to authenticated;

commit;
