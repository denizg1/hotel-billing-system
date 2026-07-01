-- Run this once in pgAdmin Query Tool on the hotel_billing database.
-- Use the postgres/admin connection, not the hotel application user.

ALTER TABLE IF EXISTS public.customers OWNER TO hotel;
ALTER TABLE IF EXISTS public.rooms OWNER TO hotel;
ALTER TABLE IF EXISTS public.stays OWNER TO hotel;
ALTER TABLE IF EXISTS public.room_cards OWNER TO hotel;
ALTER TABLE IF EXISTS public.charges OWNER TO hotel;
ALTER TABLE IF EXISTS public.invoices OWNER TO hotel;
ALTER TABLE IF EXISTS public.payments OWNER TO hotel;
ALTER TABLE IF EXISTS public.audit_logs OWNER TO hotel;

ALTER SEQUENCE IF EXISTS public.customers_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.rooms_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.stays_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.room_cards_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.charges_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.invoices_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.payments_id_seq OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.audit_logs_id_seq OWNER TO hotel;

ALTER TABLE IF EXISTS public.stays
    ADD COLUMN IF NOT EXISTS opened_by_operator_no VARCHAR(40),
    ADD COLUMN IF NOT EXISTS checked_out_by_operator_no VARCHAR(40);

ALTER TABLE IF EXISTS public.charges
    ADD COLUMN IF NOT EXISTS created_by_operator_no VARCHAR(40);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id BIGSERIAL PRIMARY KEY,
    action_type VARCHAR(30) NOT NULL,
    target_type VARCHAR(30) NOT NULL,
    target_id BIGINT,
    room_number VARCHAR(20),
    customer_name VARCHAR(120),
    operator_no VARCHAR(40) NOT NULL,
    message VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS public.audit_logs OWNER TO hotel;
ALTER SEQUENCE IF EXISTS public.audit_logs_id_seq OWNER TO hotel;

CREATE INDEX IF NOT EXISTS ix_audit_logs_action_type ON public.audit_logs(action_type);

GRANT USAGE, CREATE ON SCHEMA public TO hotel;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO hotel;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO hotel;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO hotel;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO hotel;

INSERT INTO public.rooms (room_number, daily_price, status) VALUES
    ('100', 2500.00, 'AVAILABLE'),
    ('101', 2500.00, 'AVAILABLE'),
    ('102', 2500.00, 'AVAILABLE'),
    ('103', 2500.00, 'AVAILABLE'),
    ('104', 2500.00, 'AVAILABLE'),
    ('105', 2500.00, 'AVAILABLE'),
    ('200', 3200.00, 'AVAILABLE'),
    ('201', 3200.00, 'AVAILABLE'),
    ('202', 3200.00, 'AVAILABLE'),
    ('203', 3200.00, 'AVAILABLE'),
    ('204', 3200.00, 'AVAILABLE'),
    ('205', 3200.00, 'AVAILABLE'),
    ('300', 4100.00, 'AVAILABLE'),
    ('301', 4100.00, 'AVAILABLE'),
    ('302', 4100.00, 'AVAILABLE'),
    ('303', 4100.00, 'AVAILABLE'),
    ('304', 4100.00, 'AVAILABLE'),
    ('305', 4100.00, 'AVAILABLE'),
    ('400', 5200.00, 'AVAILABLE'),
    ('401', 5200.00, 'AVAILABLE'),
    ('402', 5200.00, 'AVAILABLE'),
    ('403', 5200.00, 'AVAILABLE'),
    ('404', 5200.00, 'AVAILABLE'),
    ('405', 5200.00, 'AVAILABLE'),
    ('500', 6500.00, 'AVAILABLE'),
    ('501', 6500.00, 'AVAILABLE'),
    ('502', 6500.00, 'AVAILABLE'),
    ('503', 6500.00, 'AVAILABLE'),
    ('504', 6500.00, 'AVAILABLE'),
    ('505', 6500.00, 'AVAILABLE')
ON CONFLICT (room_number) DO NOTHING;
