-- Every product the signed-in person can open, including ones included in a program they bought.
create or replace function public.my_products() returns setof uuid
language sql stable security definer set search_path = public as $$
  select id from public.products where public.has_access(id);
$$;
grant execute on function public.my_products() to authenticated;
select count(*) from public.my_products();
