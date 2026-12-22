# Business Listings Dashboard

A full-stack Business Listings Dashboard built using **Python, FastAPI, MySQL, React, and Vite**. The application collects business information from OpenStreetMap, stores listings in a MySQL database, provides REST APIs for data aggregation and retrieval, and displays interactive business analytics through a React dashboard.

## Project Overview

The project provides a centralized platform to collect, store, analyze, search, and visualize business listings across multiple cities.

It supports bulk data insertion, duplicate prevention, searchable business records, filtering, pagination, and city-wise, category-wise, and source-wise analytics.

### Dataset Summary

| Metric | Value |
|---|---:|
| Total Business Listings | 546 |
| Cities Covered | 4 |
| Business Categories | 48 |
| Data Sources | 1 |
| Listings with Phone Numbers | 42 |
| Listings without Phone Numbers | 504 |

**Cities covered:** Jaipur, Kolkata, Chennai, and Hyderabad.

**Data source:** OpenStreetMap through the Overpass API.

## Features

### Dashboard and Analytics
- Display total business listings, cities, categories, and data sources.
- Visualize city-wise business counts using bar charts.
- Visualize category-wise business distribution using pie charts.
- Display business analytics through interactive charts.

### Business Management
- Collect business listings using Python and the OpenStreetMap Overpass API.
- Store business information in a MySQL database.
- Bulk insert multiple listings through FastAPI.
- Prevent duplicate records using business name, city, and address.
- Search listings by business name, address, or phone number.
- Filter records by city, category, and source.
- Support pagination for business records.

### Additional Features
- Business reports and CSV export.
- Dark and light theme support.
- Dashboard refresh functionality.
- Interactive REST API documentation using Swagger UI.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 18.3.1, Vite 5.4.11, JavaScript |
| Backend | Python 3.12, FastAPI 0.115.6 |
| Database | MySQL |
| ORM | SQLAlchemy 2.0.36 |
| Database Driver | PyMySQL 1.1.1 |
| Data Collection | Python Requests, OpenStreetMap Overpass API |
| Data Visualization | Recharts 2.13.3 |
| API Documentation | Swagger UI |

## Project Structure

```text
business-listings-dashboard/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── scraper/
│   │   ├── fetch_osm.py
│   │   ├── load_to_api.py
│   │   ├── make_sample_data.py
│   │   └── listings.csv
│   │
│   ├── schema.sql
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── vite.config.js
│
├── database_dump.sql
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.12
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Rubi495/business-listings-dashboard.git
cd business-listings-dashboard
```

### 2. Database Setup

Start your MySQL server.

The project uses a database named `business_listings`.

You can create the database using:

```sql
CREATE DATABASE business_listings
CHARACTER SET utf8mb4;
```

Import the provided database dump using MySQL Workbench:

1. Open MySQL Workbench.
2. Select Server → Data Import.
3. Select Import from Self-Contained File.
4. Choose `database_dump.sql`.
5. Select the target schema `business_listings`.
6. Start the import.

Alternatively, use the MySQL command line:

```bash
mysql -u root -p business_listings < database_dump.sql
```

The main database table is:

`listing_master`

It contains:

- id
- business_name
- category
- city
- address
- phone
- source
- created_at

### 3. Backend Setup

Open a terminal in the project root:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file from the example:

```powershell
Copy-Item .env.example .env
```

Update the database connection string inside `.env` with your own MySQL credentials:

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/business_listings
```

Replace `YOUR_PASSWORD` with your local MySQL password.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend URL:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

http://localhost:5173

If port 5173 is already in use, Vite may automatically select another available port.

Ensure that the FastAPI backend is running before opening the dashboard.

## API Endpoints

The FastAPI backend provides the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health check |
| POST | `/listings/bulk` | Bulk insert business listings |
| GET | `/listings` | Retrieve listings with search, filters, and pagination |
| GET | `/dashboard/summary` | Overall dashboard statistics |
| GET | `/dashboard/city-wise` | Business count by city |
| GET | `/dashboard/category-wise` | Business count by category |
| GET | `/dashboard/source-wise` | Business count by source |

### Listing Search and Filtering

The `/listings` endpoint supports the following query parameters:

| Parameter | Description |
|---|---|
| `q` | Search by business name, address, or phone |
| `city` | Filter by city |
| `category` | Filter by business category |
| `source` | Filter by data source |
| `skip` | Number of records to skip |
| `limit` | Maximum number of records to return |

Example:

```text
http://127.0.0.1:8000/listings?q=Adyar&skip=0&limit=10
```

Interactive API documentation is available at `/docs`.

## Data Collection Approach

Business listings are collected using the OpenStreetMap Overpass API.

The Python scraper retrieves available business and point-of-interest information and maps it into the following fields:

- Business name
- Category
- City
- Address
- Phone number
- Source

The collected data is stored in a CSV file before being loaded into MySQL through the FastAPI bulk insertion endpoint.

The current dataset contains 546 listings across four cities.

OpenStreetMap was selected as the data source because it provides openly accessible geographic and business-related information.

## Duplicate Handling

To avoid inserting the same business multiple times, the backend checks existing records using a combination of:

- Business name
- City
- Address

Existing records are skipped during bulk insertion.

This makes repeated CSV uploads safer and prevents duplicates based on these fields.

## Challenges Faced

- Handling temporary Overpass API server errors and request failures.
- Working with incomplete business information from OpenStreetMap.
- Managing missing phone numbers and inconsistent category tags.
- Preventing duplicate records during bulk insertion.
- Configuring communication between React and FastAPI using CORS.
- Managing MySQL database connections and SQLAlchemy dependencies.
- Implementing search, filtering, and pagination for business records.

## Data Limitations

- The current database contains 546 listings across four cities.
- Phone numbers are available for only 42 listings; the remaining records do not contain phone numbers.
- Business information depends on the completeness of OpenStreetMap records.
- The scraper may return fewer records when the Overpass API is unavailable or rate-limited.
- The dataset represents the collected listings and should not be interpreted as a complete directory of businesses in the covered cities.

## Future Improvements

- Expand business coverage to additional cities.
- Improve category normalization and address extraction.
- Add automated scheduled data collection.
- Improve scraper retry mechanisms and error monitoring.
- Introduce advanced analytics and visualizations.
- Add authentication and role-based access control.

## License and Data Attribution

Business data is sourced from OpenStreetMap contributors.

OpenStreetMap data is available under the Open Database License (ODbL).

Data attribution: https://www.openstreetmap.org/copyright

## Author

**Rubi Kumari**

GitHub: https://github.com/Rubi495

LinkedIn: https://www.linkedin.com/in/rubi-kumari-70235b2b2/
