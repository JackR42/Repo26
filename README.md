# DB42 Admin

A dev container–based web application for managing a criminal records database running on **SQL Server 2025**.

## Stack

| Layer | Technology |
|---|---|
| Database | SQL Server 2025 (`mcr.microsoft.com/mssql/server:2025-latest`) |
| Web app | Node.js · Express · EJS · Bootstrap 5 |
| Container | Docker Compose dev container |

## Quick Commands

Start SQL Server + web app (local Node process):

```bash
docker compose -f .devcontainer/docker-compose.yml up -d sqlserver
cd src
npm install
DB_HOST=localhost DB_PORT=1433 PORT=3333 node app.js
```

Start full stack in Docker:

```bash
docker compose -f .devcontainer/docker-compose.yml up -d --build
```

Stop all services:

```bash
docker compose -f .devcontainer/docker-compose.yml down
```

View service status and logs:

```bash
docker compose -f .devcontainer/docker-compose.yml ps
docker compose -f .devcontainer/docker-compose.yml logs -f sqlserver web
```

Reset database volume (fresh DB + reseed):

```bash
docker compose -f .devcontainer/docker-compose.yml down -v
docker compose -f .devcontainer/docker-compose.yml up -d sqlserver
```

## Getting Started

### Prerequisites
- [VS Code](https://code.visualstudio.com/) with the [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) extension
- Docker Desktop

### Setup

1. Clone the repository and open it in VS Code.
2. Create/update [.devcontainer/.env](.devcontainer/.env) with a strong SA password:
   ```env
   SA_PASSWORD=YourStrongPassword!
   ```
3. Reopen in container using **Dev Containers: Reopen in Container**.

Use the commands in **Quick Commands** above to start and stop services.
Open [http://localhost:3333](http://localhost:3333) after startup.

## Database Initialization

On first startup, SQL Server executes initialization scripts in [.devcontainer/init-db.sql](.devcontainer/init-db.sql) and creates:

- `DB42` database
- Core tables (`Offence`, `Person`, `Vehicle`, `VehicleOwnership`, `VehicleOffence`)
- Seed/test data for all tables

## Database Schema

```
Offence              — Criminal offence definitions
Person               — Persons of interest
Vehicle              — Registered vehicles
VehicleOwnership     — Links persons to vehicles (supports ownership history)
VehicleOffence       — Links vehicles to offences (incidents)
```

## Web Application

The admin site provides full **CRUD** and **search** for all five tables:

| Route | Description |
|---|---|
| `/offences` | Manage offence definitions |
| `/persons` | Manage persons |
| `/vehicles` | Manage vehicles |
| `/vehicle-ownerships` | Manage vehicle ownership records |
| `/vehicle-offences` | Manage vehicle–offence incidents |

Search is available on every list page via the `?q=` query parameter.

## Ports

| Port | Service |
|---|---|
| `3333` | Web application |
| `1433` | SQL Server |

## Troubleshooting

- If pages load but DB-backed routes fail, confirm SQL Server is running:
   ```bash
   docker compose -f .devcontainer/docker-compose.yml ps
   ```
- If SQL connection fails locally, run the app with explicit DB host/port:
   ```bash
   cd src
   DB_HOST=localhost DB_PORT=1433 PORT=3333 node app.js
   ```
- The app reads `SA_PASSWORD` from environment, and falls back to [.devcontainer/.env](.devcontainer/.env) when available.

## Security Notes

- The `.devcontainer/.env` file is listed in `.gitignore` and must **never** be committed.
- SQL Server runs in **Developer edition** (free for development and testing only).
