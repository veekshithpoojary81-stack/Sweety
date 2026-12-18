\set ON_ERROR_STOP on

\getenv app_password APP_DB_PASSWORD

BEGIN;

SELECT 'CREATE ROLE sweety_runtime LOGIN'
WHERE NOT EXISTS (
    SELECT 1
    FROM pg_roles
    WHERE rolname = 'sweety_runtime'
)
\gexec

ALTER ROLE sweety_runtime
    WITH LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS
    PASSWORD :'app_password';

GRANT CONNECT ON DATABASE sweety
TO sweety_runtime;

GRANT USAGE ON SCHEMA public
TO sweety_runtime;

GRANT SELECT, INSERT
ON TABLE users
TO sweety_runtime;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE readings
TO sweety_runtime;

GRANT USAGE, SELECT
ON SEQUENCE users_id_seq, readings_id_seq
TO sweety_runtime;

COMMIT;