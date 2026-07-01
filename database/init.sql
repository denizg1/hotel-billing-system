CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS rooms (
    id BIGSERIAL PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    daily_price NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE'
);

CREATE TABLE IF NOT EXISTS stays (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    room_id BIGINT NOT NULL REFERENCES rooms(id),
    check_in TIMESTAMP NOT NULL DEFAULT now(),
    check_out TIMESTAMP,
    nightly_rate NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    opened_by_operator_no VARCHAR(40),
    checked_out_by_operator_no VARCHAR(40)
);

CREATE TABLE IF NOT EXISTS room_cards (
    id BIGSERIAL PRIMARY KEY,
    card_number VARCHAR(80) NOT NULL,
    stay_id BIGINT NOT NULL REFERENCES stays(id),
    active BOOLEAN NOT NULL DEFAULT true,
    issued_at TIMESTAMP NOT NULL DEFAULT now(),
    deactivated_at TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_active_room_card_number
    ON room_cards(card_number)
    WHERE active = true;

CREATE TABLE IF NOT EXISTS charges (
    id BIGSERIAL PRIMARY KEY,
    stay_id BIGINT NOT NULL REFERENCES stays(id),
    service_name VARCHAR(80) NOT NULL,
    description VARCHAR(200),
    amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    created_by_operator_no VARCHAR(40)
);

CREATE TABLE IF NOT EXISTS invoices (
    id BIGSERIAL PRIMARY KEY,
    stay_id BIGINT NOT NULL UNIQUE REFERENCES stays(id),
    room_amount NUMERIC(10, 2) NOT NULL,
    service_amount NUMERIC(10, 2) NOT NULL,
    tax_amount NUMERIC(10, 2) NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT NOT NULL REFERENCES invoices(id),
    amount NUMERIC(10, 2) NOT NULL,
    method VARCHAR(30) NOT NULL,
    paid_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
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

CREATE INDEX IF NOT EXISTS ix_stays_status ON stays(status);
CREATE INDEX IF NOT EXISTS ix_charges_stay_id ON charges(stay_id);
CREATE INDEX IF NOT EXISTS ix_room_cards_stay_id ON room_cards(stay_id);
CREATE INDEX IF NOT EXISTS ix_audit_logs_action_type ON audit_logs(action_type);

INSERT INTO rooms (room_number, daily_price, status) VALUES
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

GRANT USAGE, CREATE ON SCHEMA public TO hotel;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO hotel;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO hotel;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO hotel;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO hotel;
