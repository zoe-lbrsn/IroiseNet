-- À coller dans Supabase > SQL Editor > Run (une seule fois)

create table collectes (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  lieu text not null,
  lat double precision not null,
  lng double precision not null,
  date_collecte date not null,
  heure_rdv time not null,
  nb_min int not null default 5,
  difficulte text not null default 'Facile',
  organisateur_id uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

create table inscriptions (
  collecte_id uuid not null references collectes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (collecte_id, user_id)
);

-- Vue publique : collectes + compteur d'inscrits (sans révéler qui est inscrit)
create view collectes_avec_inscrits as
  select c.*, (select count(*) from inscriptions i where i.collecte_id = c.id)::int as nb_inscrits
  from collectes c;

alter table collectes enable row level security;
alter table inscriptions enable row level security;

create policy "collectes lisibles par tous" on collectes for select using (true);
-- Bonus US2 : tout utilisateur connecté peut créer (les droits viennent plus tard : US11/US12)
create policy "creation par un connecté" on collectes for insert to authenticated
  with check (organisateur_id = auth.uid());

create policy "voir ses inscriptions" on inscriptions for select to authenticated using (user_id = auth.uid());
create policy "s'inscrire" on inscriptions for insert to authenticated with check (user_id = auth.uid());
create policy "se désinscrire" on inscriptions for delete to authenticated using (user_id = auth.uid());

grant select on collectes_avec_inscrits to anon, authenticated;

-- 5 collectes de test (coordonnées approximatives : à vérifier sur la carte)
insert into collectes (titre, lieu, lat, lng, date_collecte, heure_rdv, nb_min, difficulte) values
 ('Collecte plage du Petit Minou', 'Plage du Petit Minou, Plouzané', 48.3365, -4.6145, current_date + 3, '14:00', 6, 'Moyen : accès par sentier, déchets volumineux'),
 ('Nettoyage du Moulin Blanc', 'Plage du Moulin Blanc, Brest', 48.3945, -4.4375, current_date + 5, '10:00', 5, 'Facile : accès plat, déchets légers'),
 ('Collecte au port du Château', 'Port du Château, Brest', 48.3835, -4.4955, current_date + 8, '09:30', 4, 'Facile : accès plat'),
 ('Anse de Kerhuon', 'Anse de Kerhuon, Le Relecq-Kerhuon', 48.3985, -4.4035, current_date + 12, '15:00', 5, 'Facile : bord de mer, plastiques'),
 ('Pointe de l''Armorique', 'Pointe de l''Armorique, Plougastel-Daoulas', 48.348, -4.405, current_date + 15, '10:00', 8, 'Moyen : chemin côtier');
