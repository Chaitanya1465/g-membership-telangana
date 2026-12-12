import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.PostgresConnection
});

export async function healthCheck(): Promise<{ ok: boolean }> {
  if (!process.env.PostgresConnection) return { ok: false };
  await pool.query("select 1");
  return { ok: true };
}

export async function findGyms(city?: string) {
  if (city) {
    const result = await pool.query(
      `select g.id, g.owner_id as "ownerId", g.name, g.city, g.area, g.status,
              g.facilities, g.rating
       from gyms g where g.city = $1 and g.status = 'approved'
       order by g.rating desc, g.name`,
      [city]
    );
    return result.rows;
  }
  const result = await pool.query(
    `select g.id, g.owner_id as "ownerId", g.name, g.city, g.area, g.status,
            g.facilities, g.rating
     from gyms g where g.status = 'approved'
     order by g.city, g.rating desc, g.name`
  );
  return result.rows;
}

export async function findPlans(city?: string) {
  const result = city
    ? await pool.query(
        `select id, duration, name, price_paise as "pricePaise", city
         from plans where active = true and city = $1 order by id`,
        [city]
      )
    : await pool.query(
        `select id, duration, name, price_paise as "pricePaise", city
         from plans where active = true order by city, duration`
      );
  return result.rows;
}
