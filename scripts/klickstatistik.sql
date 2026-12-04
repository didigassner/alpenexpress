CREATE TABLE IF NOT EXISTS klickzahlen (
    woche DATE NOT NULL,
    kategorie ENUM('seite', 'klick') NOT NULL,
    ziel VARCHAR(160) CHARACTER SET ascii NOT NULL,
    anzahl BIGINT UNSIGNED NOT NULL DEFAULT 0,
    PRIMARY KEY (woche, kategorie, ziel)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS klickberichte (
    woche DATE NOT NULL PRIMARY KEY
) ENGINE=InnoDB;
