-- 2026-12-04: "I've paid" must carry proof: card holder name + last 4 digits ("Name · *1234").
-- Stops empty clicks from showing up as payments.
create or replace function public.request_payment(p_plan text, p_amount integer, p_note text default ''::text)
 returns jsonb language plpgsql security definer set search_path to '' as $function$
declare v_months int; v_id uuid; v_note text := btrim(coalesce(p_note, ''));
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if char_length(v_note) < 8 or v_note !~ '\*[0-9]{4}$' then
    raise exception 'Enter the card holder name and last 4 digits';
  end if;
  v_months := case p_plan when 'm1' then 1 when 'm3' then 1 when 'm6' then 1 when 'gift' then 3 when 'year' then 12 when 'year3' then 12 when 'year6' then 12 else null end;
  if v_months is null then raise exception 'Unknown plan'; end if;
  if (select count(*) from public.payments where user_id = auth.uid() and created_at > now() - interval '1 day') >= 6 then
    raise exception 'Too many payment requests today. Message us instead.';
  end if;
  select id into v_id from public.payments where user_id = auth.uid() and status = 'pending' order by created_at desc limit 1;
  if v_id is not null then
    update public.payments set plan = p_plan, months = v_months,
      amount = least(greatest(coalesce(p_amount, 0), 0), 100000000), note = left(v_note, 300), created_at = now()
      where id = v_id;
  else
    insert into public.payments (user_id, email, plan, months, amount, note)
    values (auth.uid(), auth.jwt() ->> 'email', p_plan, v_months,
            least(greatest(coalesce(p_amount, 0), 0), 100000000), left(v_note, 300))
    returning id into v_id;
  end if;
  return jsonb_build_object('id', v_id, 'status', 'pending');
end;
$function$;
