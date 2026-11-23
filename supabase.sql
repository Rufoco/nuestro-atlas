create extension if not exists pgcrypto;
create table places(
 id uuid primary key default gen_random_uuid(),
 name text not null, category text default 'otro', notes text,
 added_by text, priority boolean default false,
 lat double precision, lng double precision, address text,
 visited boolean default false, visited_date date, rating int, memory text,
 created_at timestamptz default now());
create table dismissed(
 id uuid primary key default gen_random_uuid(),
 osm_id text unique, category text, created_at timestamptz default now());
alter table places enable row level security;
alter table dismissed enable row level security;
insert into places(name,category,notes,added_by,lat,lng,address) values
('Museo Soumaya','museo','Para una tarde de arte','Dania',19.4407,-99.2043,'Plaza Carso, CDMX'),
('Contramar','restaurante','Tostadas de atún','Arnulfo',19.4147,-99.1704,'Durango 200, Roma Norte, CDMX'),
('Parque Mirador Independencia','mirador','Atardecer en Guadalajara','Dania',20.7167,-103.3030,'Zapopan, Jalisco');
