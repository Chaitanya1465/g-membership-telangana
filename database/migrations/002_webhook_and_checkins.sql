create table if not exists payment_webhook_events (
  event_id text primary key,
  provider_reference text,
  status text,
  payload_redacted boolean not null default true,
  received_at timestamptz not null default now()
);

create index if not exists payments_provider_event_id_idx
  on payments(provider_event_id);
