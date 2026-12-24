export interface RogueClient {
    mac: string;
    vendor: string;
    ssid: string;
    aid: number;
    ip: string;
    rx_bytes: number;
    tx_bytes: number;
    asleep: boolean;
    family: string;
    last_seen: string;
}

export interface RogueSSID {
    ssid: string;
    encryption: string;
    source: string;
    hot: boolean;
    clients: number;
}

export interface RogueCredential {
    client: string;
    username: string;
    password: string;
    hash: string;
    ssid: string;
}

export interface RogueIdentity {
    client: string;
    identity: string;
    inner: boolean;
    ssid: string;
}

export interface RogueWPA3 {
    client: string;
    password: string;
}

export interface RogueBypass {
    client: string;
    ssid: string;
}

export interface RoguePasspoint {
    client: string;
    info_ids: number[];
}

export interface RogueLease {
    client: string;
    ip: string;
    ap: string;
}

export interface RogueHandshake {
    file: string;
    ap: string;
    station: string;
    half: boolean;
    full: boolean;
}

export interface RogueFindings {
    credentials: RogueCredential[];
    identities: RogueIdentity[];
    wpa3: RogueWPA3[];
    bypasses: RogueBypass[];
    passpoint: RoguePasspoint[];
    leases: RogueLease[];
    handshakes: RogueHandshake[];
}

export interface RogueSnapshot {
    supported: boolean;
    running: boolean;
    recon_running: boolean;
    bruteforce_running: boolean;
    interface: string;
    ssid: string;
    bssid: string;
    channel: number;
    encryption: string;
    karma: boolean;
    loud: boolean;
    hidden: boolean;
    dhcp: boolean;
    forward: boolean;
    nat: boolean;
    upstream: string;
    subnet: string;
    captive_portal: string;
    started_at: string;
    clients: RogueClient[];
    ssids: RogueSSID[];
    findings: RogueFindings;
}
