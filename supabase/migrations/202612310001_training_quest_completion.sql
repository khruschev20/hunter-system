-- Hunter System: make the training quest completable only after today's
-- workout has been recorded. Sunday is a planned full recovery day.
-- Run this migration once in Supabase SQL Editor after the original migration.

create or replace function public.complete_training_daily_quest(p_quest_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  q public.daily_quests%rowtype;
  today date := (now() at time zone 'Africa/Johannesburg')::date;
  weekday integer := extract(dow from (now() at time zone 'Africa/Johannesburg'))::integer;
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  select * into q
  from public.daily_quests
  where id = p_quest_id and user_id = uid
  for update;

  if not found then
    raise exception 'Training quest not found';
  end if;
  if q.category <> 'Training' then
    raise exception 'This action is only for the daily training quest';
  end if;
  if q.quest_date <> today then
    raise exception 'Only today''s training quest can be completed';
  end if;
  if q.completed_at is not null then
    raise exception 'Training quest already completed';
  end if;

  -- Sunday is a genuine rest day in the programme; it does not require a log.
  -- Monday through Saturday require at least one workout journal entry today.
  if weekday <> 0 and not exists (
    select 1
    from public.workout_logs w
    where w.user_id = uid
      and (w.logged_at at time zone 'Africa/Johannesburg')::date = today
  ) then
    raise exception 'No workout was logged today. Follow the prescribed session and save at least one exercise in Training Journal before claiming this quest.';
  end if;

  update public.daily_quests
  set logged_value = greatest(logged_value, target_value)
  where id = p_quest_id and user_id = uid;

  -- Reuse the original reward transaction so XP, gold, stats, streak and rank
  -- updates remain consistent with every other daily quest.
  return public.complete_daily_quest(p_quest_id);
end;
$$;

revoke all on function public.complete_training_daily_quest(uuid) from public, anon;
grant execute on function public.complete_training_daily_quest(uuid) to authenticated;
