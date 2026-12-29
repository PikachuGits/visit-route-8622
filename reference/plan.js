// 只有在下一次看房和它之前的转场都放得下时，才占用时间。
function plan(minutes, route) {
  const slots = [];
  let elapsed = 0;
  for (const name of route.homes) {
    const start = elapsed + (slots.length ? route.transfer : 0);
    const end = start + route.visit;
    if (end > minutes) break;
    slots.push({ name, start, end });
    elapsed = end;
  }
  const count = slots.length;
  const spare = minutes - elapsed;
  const need = count === route.homes.length ? 0 : route.visit + (count ? route.transfer : 0) - spare;
  return { minutes, slots, count, elapsed, spare, need };
}
