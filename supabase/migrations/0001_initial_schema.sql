-- Elder care app: first database schema.
-- Follows docs/data-model.md. Question, task and document text lives in content/*.json,
-- so these tables store only IDs, answers, statuses and locations.
--
-- Never stored: uploaded documents, ID, account or insurance numbers, passwords, medical records.
-- Phone numbers and the message log arrive with the texting milestone.

create extension if not exists pgcrypto;

create table families (
  id uuid primary key default gen_random_uuid(),
  loved_one_name text not null,              -- first name or nickname only
  setup jsonb not null default '{}'::jsonb,  -- answers to the setup questions, by question ID
  pace text,
  settled_at timestamptz,                    -- when the lead marked "things have settled" after a crisis
  created_at timestamptz not null default now()
);

create table people (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  first_name text not null,
  role text not null check (role in ('lead', 'caregiver', 'loved_one')),
  sees text,                                 -- how often they see the loved one
  invite_token text not null unique,         -- the private link each person joins through
  created_at timestamptz not null default now()
);

create table assessment_rounds (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  round_number integer not null,
  started_at timestamptz not null default now(),
  revealed_at timestamptz,                   -- stays empty until everyone invited has submitted
  unique (family_id, round_number)
);

create table submissions (
  round_id uuid not null references assessment_rounds (id) on delete cascade,
  person_id uuid not null references people (id) on delete cascade,
  submitted_at timestamptz not null default now(),
  primary key (round_id, person_id)
);

create table answers (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references assessment_rounds (id) on delete cascade,
  person_id uuid not null references people (id) on delete cascade,
  question_id text not null,
  answer text not null,
  note text,
  updated_at timestamptz not null default now(),
  unique (round_id, person_id, question_id)
);

create table task_states (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  task_id text not null,
  status text not null check (status in ('open', 'done', 'skipped', 'later')),
  owner_person_id uuid references people (id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (family_id, task_id)
);

create table document_locations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  document text not null,                    -- the document's name from the content sheet
  status text,
  location text,                             -- where it is kept, in the family's own words
  updated_at timestamptz not null default now(),
  unique (family_id, document)
);

create table confidence_checks (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people (id) on delete cascade,
  score integer not null check (score between 0 and 10),
  asked_at timestamptz not null default now()
);

create index on people (family_id);
create index on answers (round_id);
create index on task_states (family_id);

-- Locked by default. With row-level security on and no policies, nothing can be read or
-- written from a browser. All access goes through the app's server, which checks the
-- person's invite link and enforces "blind, then reveal" before returning any answers.
alter table families enable row level security;
alter table people enable row level security;
alter table assessment_rounds enable row level security;
alter table submissions enable row level security;
alter table answers enable row level security;
alter table task_states enable row level security;
alter table document_locations enable row level security;
alter table confidence_checks enable row level security;
