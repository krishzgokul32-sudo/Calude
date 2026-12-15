-- FDE Path Academy - organizations with admin / member roles (run after schema.sql).
-- One organization per user. Admins create the org, add members, assign lessons and see progress.
create table public.organizations(
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  invite_code text not null unique default upper(substr(md5(random()::text||clock_timestamp()::text),1,8)),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now());
create table public.org_members(
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('admin','member')),
  display_name text check (char_length(display_name) <= 80),
  joined_at timestamptz not null default now(),
  primary key (org_id,user_id));
create table public.assignments(
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^[0-9]{1,2}\.[0-9]{1,2}$'),
  due date,
  note text check (char_length(note) <= 300),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (org_id,lesson_id));
create index on public.assignments(org_id);
alter table public.organizations enable row level security;
alter table public.org_members enable row level security;
alter table public.assignments enable row level security;

create or replace function public.my_org() returns uuid language sql stable security definer set search_path='' as
$$ select org_id from public.org_members where user_id = auth.uid() $$;
create or replace function public.is_org_admin(o uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.org_members where org_id = o and user_id = auth.uid() and role = 'admin') $$;

create policy "members read own org" on public.organizations for select to authenticated using (id = public.my_org());
create policy "members read members" on public.org_members for select to authenticated using (org_id = public.my_org());
create policy "members read assignments" on public.assignments for select to authenticated using (org_id = public.my_org());
create policy "admins add assignments" on public.assignments for insert to authenticated with check (public.is_org_admin(org_id));
create policy "admins edit assignments" on public.assignments for update to authenticated using (public.is_org_admin(org_id)) with check (public.is_org_admin(org_id));
create policy "admins remove assignments" on public.assignments for delete to authenticated using (public.is_org_admin(org_id));

create or replace function public.create_org(org_name text, my_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare o uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if exists(select 1 from public.org_members where user_id = auth.uid()) then raise exception 'You are already in an organization'; end if;
  insert into public.organizations(name, created_by) values (trim(org_name), auth.uid()) returning id into o;
  insert into public.org_members(org_id, user_id, role, display_name) values (o, auth.uid(), 'admin', nullif(trim(my_name),''));
  return o;
end $$;

create or replace function public.join_org(code text, my_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare o uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if exists(select 1 from public.org_members where user_id = auth.uid()) then raise exception 'You are already in an organization'; end if;
  select id into o from public.organizations where invite_code = upper(trim(code));
  if o is null then raise exception 'That invite code is not valid'; end if;
  insert into public.org_members(org_id, user_id, role, display_name) values (o, auth.uid(), 'member', nullif(trim(my_name),''));
  return o;
end $$;

create or replace function public.leave_org() returns void language plpgsql security definer set search_path='' as $$
declare o uuid := public.my_org();
begin
  if o is null then return; end if;
  if public.is_org_admin(o) and (select count(*) from public.org_members where org_id = o and role = 'admin') = 1
     and (select count(*) from public.org_members where org_id = o) > 1 then
    raise exception 'Make someone else an admin before you leave';
  end if;
  delete from public.org_members where org_id = o and user_id = auth.uid();
  if not exists(select 1 from public.org_members where org_id = o) then delete from public.organizations where id = o; end if;
end $$;

create or replace function public.set_member_role(member uuid, new_role text) returns void language plpgsql security definer set search_path='' as $$
declare o uuid := public.my_org();
begin
  if not public.is_org_admin(o) then raise exception 'Only admins can change roles'; end if;
  if new_role not in ('admin','member') then raise exception 'Unknown role'; end if;
  if new_role = 'member' and (select count(*) from public.org_members where org_id = o and role = 'admin' and user_id <> member) = 0 then
    raise exception 'An organization needs at least one admin';
  end if;
  update public.org_members set role = new_role where org_id = o and user_id = member;
end $$;

create or replace function public.remove_member(member uuid) returns void language plpgsql security definer set search_path='' as $$
declare o uuid := public.my_org();
begin
  if not public.is_org_admin(o) then raise exception 'Only admins can remove members'; end if;
  if member = auth.uid() then raise exception 'Use Leave organization to remove yourself'; end if;
  delete from public.org_members where org_id = o and user_id = member;
end $$;

create or replace function public.new_invite_code() returns text language plpgsql security definer set search_path='' as $$
declare o uuid := public.my_org(); c text;
begin
  if not public.is_org_admin(o) then raise exception 'Only admins can change the invite code'; end if;
  c := upper(substr(md5(random()::text||clock_timestamp()::text),1,8));
  update public.organizations set invite_code = c where id = o;
  return c;
end $$;

create or replace function public.rename_org(new_name text) returns void language plpgsql security definer set search_path='' as $$
declare o uuid := public.my_org();
begin
  if not public.is_org_admin(o) then raise exception 'Only admins can rename the organization'; end if;
  update public.organizations set name = trim(new_name) where id = o;
end $$;

create or replace function public.org_dashboard() returns table(user_id uuid, role text, display_name text, email text, joined_at timestamptz, progress jsonb, updated_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
declare o uuid := public.my_org();
begin
  if not public.is_org_admin(o) then raise exception 'Only admins can see the dashboard'; end if;
  return query select m.user_id, m.role, m.display_name, u.email::text, m.joined_at, p.data, p.updated_at
    from public.org_members m join auth.users u on u.id = m.user_id left join public.progress p on p.user_id = m.user_id
    where m.org_id = o order by m.role, m.joined_at;
end $$;

create or replace function public.my_org_info() returns table(id uuid, name text, invite_code text, role text, members bigint)
language sql stable security definer set search_path='' as $$
  select o.id, o.name, case when m.role = 'admin' then o.invite_code end, m.role,
    (select count(*) from public.org_members x where x.org_id = o.id)
  from public.org_members m join public.organizations o on o.id = m.org_id where m.user_id = auth.uid()
$$;

revoke all on function public.create_org(text,text), public.join_org(text,text), public.leave_org(), public.set_member_role(uuid,text),
  public.remove_member(uuid), public.new_invite_code(), public.rename_org(text), public.org_dashboard(), public.my_org_info(),
  public.my_org(), public.is_org_admin(uuid) from public, anon;
grant execute on function public.create_org(text,text), public.join_org(text,text), public.leave_org(), public.set_member_role(uuid,text),
  public.remove_member(uuid), public.new_invite_code(), public.rename_org(text), public.org_dashboard(), public.my_org_info(),
  public.my_org(), public.is_org_admin(uuid) to authenticated;
-- Members may read the org name, never the invite code (admins get it from my_org_info()).
revoke select on public.organizations from authenticated, anon;
grant select (id, name, created_at) on public.organizations to authenticated;
