IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'DB42')
BEGIN
    CREATE DATABASE DB42;
    PRINT 'Database DB42 created.';
END
ELSE
    PRINT 'Database DB42 already exists.';
GO

USE DB42;
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Offence')
BEGIN
    CREATE TABLE Offence (
        OffenceId       INT             NOT NULL IDENTITY(1,1) PRIMARY KEY,
        Code            NVARCHAR(50)    NOT NULL UNIQUE,
        Title           NVARCHAR(255)   NOT NULL,
        Description     NVARCHAR(MAX)   NULL,
        Category        NVARCHAR(100)   NULL,
        Severity        NVARCHAR(50)    NULL,        -- e.g. Summary, Indictable, Either-way
        MaxSentence     NVARCHAR(100)   NULL,        -- e.g. '10 years', 'Unlimited fine'
        IsActive        BIT             NOT NULL DEFAULT 1,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table Offence created.';
END
ELSE
    PRINT 'Table Offence already exists.';
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Person')
BEGIN
    CREATE TABLE Person (
        PersonId        INT             NOT NULL IDENTITY(1,1) PRIMARY KEY,
        FirstName       NVARCHAR(100)   NOT NULL,
        LastName        NVARCHAR(100)   NOT NULL,
        DateOfBirth     DATE            NULL,
        Gender          NVARCHAR(20)    NULL,
        NationalIdNo    NVARCHAR(50)    NULL UNIQUE,
        Email           NVARCHAR(255)   NULL UNIQUE,
        Phone           NVARCHAR(50)    NULL,
        Address         NVARCHAR(500)   NULL,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table Person created.';
END
ELSE
    PRINT 'Table Person already exists.';
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Vehicle')
BEGIN
    CREATE TABLE Vehicle (
        VehicleId       INT             NOT NULL IDENTITY(1,1) PRIMARY KEY,
        Registration    NVARCHAR(20)    NOT NULL UNIQUE,
        Make            NVARCHAR(100)   NOT NULL,
        Model           NVARCHAR(100)   NOT NULL,
        Year            SMALLINT        NULL,
        Colour          NVARCHAR(50)    NULL,
        VIN             NVARCHAR(50)    NULL UNIQUE,
        FuelType        NVARCHAR(50)    NULL,   -- e.g. Petrol, Diesel, Electric
        BodyType        NVARCHAR(50)    NULL,   -- e.g. Saloon, SUV, Van
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Table Vehicle created.';
END
ELSE
    PRINT 'Table Vehicle already exists.';
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'VehicleOwnership')
BEGIN
    CREATE TABLE VehicleOwnership (
        OwnershipId     INT             NOT NULL IDENTITY(1,1) PRIMARY KEY,
        PersonId        INT             NOT NULL,
        VehicleId       INT             NOT NULL,
        OwnedFrom       DATE            NOT NULL,
        OwnedTo         DATE            NULL,       -- NULL = current owner
        IsPrimary       BIT             NOT NULL DEFAULT 1,
        CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_Ownership_Person  FOREIGN KEY (PersonId)  REFERENCES Person(PersonId),
        CONSTRAINT FK_Ownership_Vehicle FOREIGN KEY (VehicleId) REFERENCES Vehicle(VehicleId)
    );
    PRINT 'Table VehicleOwnership created.';
END
ELSE
    PRINT 'Table VehicleOwnership already exists.';
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'VehicleOffence')
BEGIN
    CREATE TABLE VehicleOffence (
        VehicleOffenceId    INT             NOT NULL IDENTITY(1,1) PRIMARY KEY,
        VehicleId           INT             NOT NULL,
        OffenceId           INT             NOT NULL,
        IncidentDate        DATETIME2       NOT NULL,
        Location            NVARCHAR(500)   NULL,
        Role                NVARCHAR(100)   NULL,       -- e.g. Used, Stolen, Abandoned, Suspected
        Notes               NVARCHAR(MAX)   NULL,
        ReportedBy          NVARCHAR(255)   NULL,
        CreatedAt           DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt           DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_VehicleOffence_Vehicle FOREIGN KEY (VehicleId) REFERENCES Vehicle(VehicleId),
        CONSTRAINT FK_VehicleOffence_Offence FOREIGN KEY (OffenceId) REFERENCES Offence(OffenceId)
    );
    PRINT 'Table VehicleOffence created.';
END
ELSE
    PRINT 'Table VehicleOffence already exists.';
GO

-- =============================================
-- SEED DATA
-- =============================================

-- Offences
IF NOT EXISTS (SELECT 1 FROM Offence)
BEGIN
    INSERT INTO Offence (Code, Title, Description, Category, Severity, MaxSentence, IsActive) VALUES
    ('RTA001', 'Dangerous Driving',         'Driving a motor vehicle dangerously on a road or public place.',                              'Road Traffic',  'Indictable',   '2 years',        1),
    ('RTA002', 'Drink Driving',             'Operating a vehicle with a blood alcohol level above the legal limit.',                       'Road Traffic',  'Summary',      '6 months',       1),
    ('RTA003', 'Driving Without Insurance', 'Using a motor vehicle on a public road without a valid insurance policy.',                    'Road Traffic',  'Summary',      'Unlimited fine', 1),
    ('RTA004', 'Speeding',                  'Exceeding the posted speed limit on a public road.',                                          'Road Traffic',  'Summary',      'Unlimited fine', 1),
    ('THE001', 'Vehicle Theft',             'Taking a motor vehicle without the consent of the owner.',                                    'Theft',         'Indictable',   '7 years',        1),
    ('THE002', 'Aggravated Vehicle Theft',  'Taking a motor vehicle without consent while using threats or violence.',                     'Theft',         'Indictable',   '14 years',       1),
    ('DRG001', 'Drug Driving',              'Driving or attempting to drive whilst unfit through drugs.',                                  'Drug',          'Summary',      '6 months',       1),
    ('FRD001', 'Insurance Fraud',           'Deliberately making a false insurance claim relating to a motor vehicle.',                    'Fraud',         'Indictable',   '10 years',       1),
    ('VIO001', 'Road Rage Assault',         'Assaulting another person arising from a dispute on the road.',                               'Violent',       'Either-way',   '5 years',        1),
    ('ENV001', 'Illegal Dumping',           'Using a vehicle to transport and dump waste illegally.',                                      'Environmental', 'Summary',      'Unlimited fine', 1);
    PRINT 'Offence seed data inserted.';
END
GO

-- Persons
IF NOT EXISTS (SELECT 1 FROM Person)
BEGIN
    INSERT INTO Person (FirstName, LastName, DateOfBirth, Gender, NationalIdNo, Email, Phone, Address) VALUES
    ('James',    'Anderson',  '1985-03-14', 'Male',   'NI100001', 'j.anderson@example.com',  '07700900001', '12 Oak Street, London, E1 4AB'),
    ('Sarah',    'Mitchell',  '1990-07-22', 'Female', 'NI100002', 's.mitchell@example.com',  '07700900002', '34 Maple Avenue, Manchester, M2 5CD'),
    ('David',    'Thompson',  '1978-11-05', 'Male',   'NI100003', 'd.thompson@example.com',  '07700900003', '8 Birch Road, Birmingham, B3 6EF'),
    ('Laura',    'Hughes',    '1995-01-30', 'Female', 'NI100004', 'l.hughes@example.com',    '07700900004', '56 Cedar Lane, Leeds, LS1 7GH'),
    ('Kevin',    'Patel',     '1982-09-17', 'Male',   'NI100005', 'k.patel@example.com',     '07700900005', '90 Elm Close, Bristol, BS4 8IJ'),
    ('Emma',     'Clarke',    '1993-05-08', 'Female', 'NI100006', 'e.clarke@example.com',    '07700900006', '3 Willow Way, Liverpool, L5 2KL'),
    ('Michael',  'Foster',    '1970-12-25', 'Male',   'NI100007', 'm.foster@example.com',    '07700900007', '21 Pine Drive, Sheffield, S6 3MN'),
    ('Natalie',  'Green',     '1988-04-11', 'Female', 'NI100008', 'n.green@example.com',     '07700900008', '67 Ash Court, Nottingham, NG7 4OP'),
    ('Robert',   'Barnes',    '1975-08-29', 'Male',   'NI100009', 'r.barnes@example.com',    '07700900009', '14 Sycamore Path, Cardiff, CF1 5QR'),
    ('Olivia',   'Walsh',     '2000-02-14', 'Female', 'NI100010', 'o.walsh@example.com',     '07700900010', '29 Hazel Grove, Edinburgh, EH2 6ST');
    PRINT 'Person seed data inserted.';
END
GO

-- Vehicles
IF NOT EXISTS (SELECT 1 FROM Vehicle)
BEGIN
    INSERT INTO Vehicle (Registration, Make, Model, Year, Colour, VIN, FuelType, BodyType) VALUES
    ('AB12 CDE', 'Ford',       'Focus',       2018, 'Blue',   'WF0FXXGCHFJR12345', 'Petrol',  'Hatchback'),
    ('XY21 FGH', 'Vauxhall',   'Astra',       2020, 'Silver', '1G1ZB5ST5JF100001', 'Diesel',  'Saloon'),
    ('LM19 IJK', 'BMW',        '3 Series',    2019, 'Black',  'WBA8E9G50JNU12345', 'Petrol',  'Saloon'),
    ('PQ70 LMN', 'Toyota',     'Yaris',       2021, 'White',  'JTDBT923X71234567', 'Hybrid',  'Hatchback'),
    ('RS22 OPQ', 'Volkswagen', 'Golf',        2022, 'Red',    'WVWZZZ1KZAM123456', 'Petrol',  'Hatchback'),
    ('TU18 RST', 'Audi',       'A4',          2018, 'Grey',   'WAUZZZ8K4BA123456', 'Diesel',  'Saloon'),
    ('VW23 UVW', 'Mercedes',   'C-Class',     2023, 'White',  'WDD2050421F123456', 'Electric','Saloon'),
    ('CD16 XYZ', 'Renault',    'Clio',        2016, 'Green',  'VF1CB0HAAF1234567', 'Petrol',  'Hatchback'),
    ('EF67 ABC', 'Nissan',     'Qashqai',     2017, 'Orange', 'SJNFBAF15U1234567', 'Diesel',  'SUV'),
    ('GH20 DEF', 'Land Rover', 'Defender',    2020, 'Black',  'SALLDWHE4MA123456', 'Diesel',  'SUV');
    PRINT 'Vehicle seed data inserted.';
END
GO

-- VehicleOwnership
IF NOT EXISTS (SELECT 1 FROM VehicleOwnership)
BEGIN
    INSERT INTO VehicleOwnership (PersonId, VehicleId, OwnedFrom, OwnedTo, IsPrimary) VALUES
    (1,  1,  '2018-06-01', NULL,         1),
    (2,  2,  '2020-09-15', NULL,         1),
    (3,  3,  '2019-03-20', NULL,         1),
    (4,  4,  '2021-11-01', NULL,         1),
    (5,  5,  '2022-01-10', NULL,         1),
    (6,  6,  '2018-07-22', NULL,         1),
    (7,  7,  '2023-04-05', NULL,         1),
    (8,  8,  '2016-12-14', '2022-03-01', 1),  -- previous owner
    (9,  8,  '2022-03-02', NULL,         1),  -- current owner
    (10, 9,  '2017-08-30', NULL,         1),
    (1,  10, '2020-05-19', NULL,         0),  -- James also has a second vehicle
    (3,  5,  '2021-01-01', '2021-12-31', 0);  -- David previously co-owned vehicle 5
    PRINT 'VehicleOwnership seed data inserted.';
END
GO

-- VehicleOffences
IF NOT EXISTS (SELECT 1 FROM VehicleOffence)
BEGIN
    INSERT INTO VehicleOffence (VehicleId, OffenceId, IncidentDate, Location, Role, Notes, ReportedBy) VALUES
    (1,  2,  '2023-08-12 02:15:00', 'A40 Westbound, London',              'Used',      'Driver failed roadside breath test. Reading 98mg/100ml.', 'PC Harris'),
    (2,  4,  '2024-01-05 14:30:00', 'M6 Northbound, Junction 12',         'Used',      'Recorded at 97mph in a 70mph zone.',                       'Sgt Williams'),
    (3,  5,  '2023-11-20 03:45:00', 'Broad Street Car Park, Birmingham',  'Stolen',    'Vehicle reported stolen. CCTV captured partial plates.',   'PC Singh'),
    (4,  3,  '2024-03-17 10:00:00', 'High Street, Leeds',                 'Used',      'No valid insurance policy found on MID check.',            'PC Patel'),
    (5,  1,  '2023-07-04 18:20:00', 'B4056 Rural Road, Worcestershire',   'Used',      'Witnessed overtaking on blind bend at speed.',             'PC Thompson'),
    (6,  8,  '2024-05-01 09:00:00', 'Southwark, London',                  'Used',      'Owner submitted fraudulent total-loss claim.',             'Det Sgt Moore'),
    (7,  6,  '2023-12-31 23:50:00', 'City Centre, Manchester',            'Used',      'Carjacking at traffic lights. Weapon suspected.',          'Insp Clarke'),
    (8,  7,  '2024-02-14 21:00:00', 'Clifton Suspension Bridge, Bristol', 'Used',      'Drug swab positive for cocaine on steering wheel.',        'PC Adams'),
    (9,  10, '2024-04-22 07:30:00', 'Industrial Estate, Coventry',        'Used',      'Vehicle loaded with commercial waste, dumped on-site.',    'PCSO Evans'),
    (10, 9,  '2023-09-09 16:45:00', 'Princes Street, Edinburgh',          'Used',      'Driver assaulted cyclist following minor collision.',       'PC MacDonald'),
    (1,  4,  '2024-06-18 08:10:00', 'A3 Southbound, Surrey',              'Used',      'Clocked at 102mph. Same vehicle as prior drink-drive.',    'PC Harris'),
    (3,  2,  '2024-07-07 00:30:00', 'Broad Lane, Sheffield',              'Suspected', 'Driver fled scene. Vehicle later found matching description.', 'Sgt Lee');
    PRINT 'VehicleOffence seed data inserted.';
END
GO
