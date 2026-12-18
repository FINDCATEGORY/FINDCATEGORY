-- ============================================================
-- FINDCATEGORY Web Studio — Supabase PostgreSQL Schema
-- Run this SQL in Supabase SQL Editor when enabling remote DB.
-- ============================================================

-- 1. Studio Inquiries (Finder > 제작 문의 영구 보관)
create table if not exists public.studio_inquiries (
  id uuid primary key default gen_random_uuid(),
  inquiry_id text not null unique,
  name text not null,
  company text,
  email text not null,
  phone text,
  project_type text not null,
  budget_range text not null,
  timeline text not null default 'flexible',
  selected_plan text,
  reference_url text,
  message text not null,
  created_at timestamptz not null default now()
);

-- 2. Private 1:1 Client Chat Threads (Messages 클라이언트별 상담방)
create table if not exists public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  inquiry_id text not null unique,
  access_token_hash text not null,
  client_name text not null,
  client_company text,
  client_email text not null,
  client_phone text,
  project_type text not null default 'ai-web',
  budget_range text not null default 'undecided',
  selected_plan text,
  reference_url text,
  initial_summary text not null,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'completed', 'archived')),
  unread_by_admin integer not null default 0,
  unread_by_client integer not null default 0,
  last_message_preview text not null default '',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_threads_last_message_at
  on public.chat_threads (last_message_at desc);

create index if not exists idx_chat_threads_inquiry_email
  on public.chat_threads (inquiry_id, client_email);

-- 3. Private 1:1 Chat Messages
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  sender_role text not null check (sender_role in ('client', 'admin', 'system')),
  sender_name text not null,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_thread_created
  on public.chat_messages (thread_id, created_at asc);

-- 4. Terminal File Download Codes (설정 > 구글 드라이브 다운로드 코드 영구 보관)
create table if not exists public.studio_downloads (
  id uuid primary key default gen_random_uuid(),
  access_code text not null unique,
  download_code text not null unique,
  title text not null,
  description text,
  source_type text not null default 'url'
    check (source_type in ('url', 'upload')),
  external_url text,
  download_count integer not null default 0,
  expires_at text,
  created_at timestamptz not null default now()
);

create index if not exists idx_studio_downloads_created_at
  on public.studio_downloads (created_at desc);

-- 5. Work-In-Progress Projects (바탕화면 > 제작 중 폴더 작업물 영구 보관)
create table if not exists public.studio_wip_projects (
  id text primary key,
  title text not null,
  client_name text not null default '클라이언트',
  category text not null default 'BRAND IDENTITY',
  status text not null default '시안 제작 중',
  progress integer not null default 0,
  updated_at text not null,
  summary text not null default '',
  password text not null,
  steps jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  notes jsonb not null default '[]'::jsonb,
  preview_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_studio_wip_projects_created_at
  on public.studio_wip_projects (created_at desc);

-- Enable Row Level Security (server API uses SUPABASE_SERVICE_ROLE_KEY)
alter table public.studio_inquiries enable row level security;
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
alter table public.studio_downloads enable row level security;
alter table public.studio_wip_projects enable row level security;
