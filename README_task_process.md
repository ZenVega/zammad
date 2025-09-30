# Progress/ problems / Development
## Setup // approx. 1h
### PostgreSQL authentication confusion

Install postgres on fedora:
```
sudo dnf install postgresql-server postgresql-contrib
sudo postgresql-setup --initdb
sudo systemctl enable --now postgresql
```
Fedora PostgreSQL defaults use peer for local connections: this means Unix user identity is used, not a password.
Zammad setup expects password authentication (md5).

Password was set, but connections failed
Postgres password inside psql:

`ALTER USER postgres PASSWORD 'test';`

But pg_hba.conf still had peer for postgres.
Unix socket connections ignored the password (peer), while TCP connections required a password (md5).
Zammad user lacked privileges
Even after connecting, the zammad user couldn’t create databases because it didn’t have the CREATEDB privilege.

Solution:
Edit: /var/lib/pgsql/data/pg_hba.conf

# local connections require password (md5)
local   all             all                                     md5
# TCP connections (IPv4 & IPv6)
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
# replication connections
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            ident
host    replication     all             ::1/128                 ident

restart postgresql
`sudo ststemctl restart postgresql`

```
sudo -iu postgres
psql
ALTER USER postgres WITH PASSWORD 'test';
CREATE USER zammad WITH PASSWORD 'test';
ALTER USER zammad CREATEDB;   -- needed for Rails/Zammad
\q
exit
```
configure: config/database.yml

`rails zammad:bootstrap:init`

### Questions / to check

 - Slightly different setup for fedora
 - Running zammad via `forego start -r` breaks on routes `/desktop` or `mobile` why?
 - Yet to check:
    - Redis
    - Ruby
    - GraphQL

## Analysis

 - Check StyleGuide
 - Get language servers running
 - General structure of the app. Where does the frontend live.
 - Get browser dev tools for vue

 - TicketOverviews view as blueprint -> TicketListTable
    - import TicketListTable from '#desktop/components/Ticket/TicketListTable.vue'
    - Ticket list takes care of fetching data. Reuse for my purpose
 - How to get ticket data into component // what is Pinia
 - Why using refs??

 - What are composables?
 Composables are like hooks, they consume the store and expose functionality (getter, setter, computed properties).

 - What are entities?
    hold the actual data, actions, and mutations. take care of fetching and exposing that data, 

## Development

In order to populate our dashboard with the daily Tickets we need:
    - A <TicketPreviewList> that lives in `desktop/components/Tickets`
    - This List accepts an array of TicketById

I am gonna reuse the Overview store to fetch my ticket data for now. 

## Next Steps
 - Migrate the ticket fetching logic into the component's own store and composable. 
The ticket filtering by Date should also be handled there. 
In `/desktop/entities/ticket` we add the store in tickerDashboard.ts as our entity and in /composables we add ticketTodayByDashboard.ts
The corresponding queries go to `/graphql/queries/ticket/dashboard.ts`

- Create proper widget instead of table with tickets
- Include testing
- Update documentation with fedora install guide

