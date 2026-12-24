import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { ClipboardService } from '../../services/clipboard.service';
import { RogueSnapshot } from '../../models/rogue';

interface RoguePreset {
    name: string;
    description: string;
    fields: any;
}

@Component({
    selector: 'ui-rogue-ap',
    templateUrl: './rogue-ap.component.html',
    styleUrls: ['./rogue-ap.component.scss']
})
export class RogueApComponent implements OnInit, OnDestroy {
    cfgKeys: string[] = [
        'wifi.interface',
        'wifi.handshakes.file',
        'wifi.rogue.ssid',
        'wifi.rogue.encryption',
        'wifi.rogue.bssid',
        'wifi.rogue.channel',
        'wifi.rogue.password',
        'wifi.rogue.wpa3.wordlist',
        'wifi.rogue.wpa3.tdi',
        'wifi.rogue.owe_transition',
        'wifi.rogue.enterprise.cert',
        'wifi.rogue.enterprise.key',
        'wifi.rogue.enterprise.cn',
        'wifi.rogue.enterprise.tlv_bypass',
        'wifi.rogue.passpoint',
        'wifi.rogue.passpoint.ois',
        'wifi.rogue.passpoint.realms',
        'wifi.rogue.passpoint.domains',
        'wifi.rogue.passpoint.mccmnc',
        'wifi.rogue.karma',
        'wifi.rogue.loud',
        'wifi.rogue.hidden',
        'wifi.rogue.modern_phy',
        'wifi.rogue.essid_strip',
        'wifi.rogue.pool',
        'wifi.rogue.pool.creds',
        'wifi.rogue.filter.ssid',
        'wifi.rogue.filter.ssid.mode',
        'wifi.rogue.filter.mac',
        'wifi.rogue.filter.mac.mode',
        'wifi.rogue.dhcp',
        'wifi.rogue.subnet',
        'wifi.rogue.forward',
        'wifi.rogue.upstream',
        'wifi.rogue.route_overlap',
        'wifi.rogue.dhcp.routes',
        'wifi.rogue.forward_mcast',
        'wifi.rogue.captive_portal',
        'wifi.rogue.soft_deauth',
        'wifi.rogue.autosteer',
        'wifi.rogue.deauth.reason',
        'wifi.rogue.ack_shadow',
        'wifi.rogue.shadow_ssid'
    ];

    snapshot: RogueSnapshot = this.emptySnapshot();
    cfg: any = this.defaultCfg();
    presets: RoguePreset[] = [];
    session: any = null;
    ifaceNames: string[] = [];
    aliases: any = {};
    rogueEvents: any[] = [];
    subscriptions: any[] = [];

    formLoaded: boolean = false;
    touched: boolean = false;
    starting: boolean = false;
    stopping: boolean = false;
    stopCompeting: boolean = true;
    liveTab: string = 'clients';
    showPreview: boolean = false;
    showLastFindings: boolean = false;
    operatorWarning: boolean = false;
    revealed: any = {};

    error: string = '';
    status: string = '';
    validationErrors: string[] = [];
    checks: any[] = [];
    commandPreview: string = '';

    constructor(public api: ApiService, public clipboard: ClipboardService) { }

    ngOnInit() {
        this.presets = this.buildPresets();
        this.subscriptions = [
            this.api.onNewData.subscribe(session => {
                this.update(session);
            }),
            this.api.onNewEvents.subscribe(events => {
                this.updateEvents(events);
            })
        ];
        this.update(this.api.session);
        this.updateEvents(this.api.events);
    }

    ngOnDestroy() {
        for (let i = 0; i < this.subscriptions.length; i++) {
            this.subscriptions[i].unsubscribe();
        }
        this.subscriptions = [];
    }

    private emptySnapshot(): RogueSnapshot {
        return {
            supported: false,
            running: false,
            recon_running: false,
            bruteforce_running: false,
            interface: '',
            ssid: '',
            bssid: '',
            channel: 0,
            encryption: '',
            karma: false,
            loud: false,
            hidden: false,
            dhcp: false,
            forward: false,
            nat: false,
            upstream: '',
            subnet: '',
            captive_portal: '',
            started_at: '',
            clients: [],
            ssids: [],
            findings: {
                credentials: [],
                identities: [],
                wpa3: [],
                bypasses: [],
                passpoint: [],
                leases: [],
                handshakes: []
            }
        };
    }

    private defaultCfg(): any {
        return {
            'wifi.interface': '',
            'wifi.handshakes.file': '~/bettercap-wifi-handshakes.pcap',
            'wifi.rogue.ssid': 'FreeWiFi',
            'wifi.rogue.encryption': 'open',
            'wifi.rogue.bssid': '',
            'wifi.rogue.channel': '0',
            'wifi.rogue.password': '',
            'wifi.rogue.wpa3.wordlist': '',
            'wifi.rogue.wpa3.tdi': 'false',
            'wifi.rogue.owe_transition': 'false',
            'wifi.rogue.enterprise.cert': '',
            'wifi.rogue.enterprise.key': '',
            'wifi.rogue.enterprise.cn': '',
            'wifi.rogue.enterprise.tlv_bypass': 'false',
            'wifi.rogue.passpoint': 'false',
            'wifi.rogue.passpoint.ois': '5a03ba0000,001bc50460',
            'wifi.rogue.passpoint.realms': '',
            'wifi.rogue.passpoint.domains': '',
            'wifi.rogue.passpoint.mccmnc': '',
            'wifi.rogue.karma': 'true',
            'wifi.rogue.loud': 'false',
            'wifi.rogue.hidden': 'true',
            'wifi.rogue.modern_phy': 'true',
            'wifi.rogue.essid_strip': 'false',
            'wifi.rogue.pool': 'attwifi,xfinitywifi,Nintendo_Zone1,NZ@McD1,BTWiFi-with-FON,linksys,NETGEAR,FreeWifi',
            'wifi.rogue.pool.creds': 'Tesla Guest:abcd123456,sonoffDiy:20170618sn',
            'wifi.rogue.filter.ssid': '',
            'wifi.rogue.filter.ssid.mode': 'allow',
            'wifi.rogue.filter.mac': '',
            'wifi.rogue.filter.mac.mode': 'allow',
            'wifi.rogue.dhcp': 'true',
            'wifi.rogue.subnet': '10.0.0.0/24',
            'wifi.rogue.forward': 'true',
            'wifi.rogue.upstream': '',
            'wifi.rogue.route_overlap': 'true',
            'wifi.rogue.dhcp.routes': '',
            'wifi.rogue.forward_mcast': 'true',
            'wifi.rogue.captive_portal': '',
            'wifi.rogue.soft_deauth': 'true',
            'wifi.rogue.autosteer': 'false',
            'wifi.rogue.deauth.reason': '3',
            'wifi.rogue.ack_shadow': 'ibss',
            'wifi.rogue.shadow_ssid': 'shd-net'
        };
    }

    private buildPresets(): RoguePreset[] {
        return [
            {
                name: 'Open KARMA AP',
                description: 'Open network with DHCP/NAT, Internet sharing and KARMA.',
                fields: {
                    'wifi.rogue.ssid': 'FreeWiFi',
                    'wifi.rogue.encryption': 'open',
                    'wifi.rogue.karma': 'true',
                    'wifi.rogue.dhcp': 'true',
                    'wifi.rogue.forward': 'true'
                }
            },
            {
                name: 'WPA2 handshake capture',
                description: 'Impersonate a WPA2 network and capture half handshakes.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'wpa2',
                    'wifi.rogue.password': '',
                    'wifi.rogue.soft_deauth': 'true',
                    'wifi.rogue.autosteer': 'false'
                }
            },
            {
                name: 'Working WPA2 AP',
                description: 'Serve a WPA2 network with a known password and forward traffic.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'wpa2',
                    'wifi.rogue.password': 'sup3rs3cr3t',
                    'wifi.rogue.dhcp': 'true',
                    'wifi.rogue.forward': 'true'
                }
            },
            {
                name: 'WPA3 SAE dictionary',
                description: 'Test a wordlist online against WPA3 SAE clients.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'wpa3',
                    'wifi.rogue.wpa3.wordlist': ''
                }
            },
            {
                name: 'Enterprise PEAP capture',
                description: 'Capture EAP identities and PEAP/MSCHAPv2/GTC credentials.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'enterprise',
                    'wifi.rogue.enterprise.tlv_bypass': 'false',
                    'wifi.rogue.passpoint': 'false'
                }
            },
            {
                name: 'Passpoint bait',
                description: 'Advertise Hotspot 2.0/Passpoint on the enterprise persona.',
                fields: {
                    'wifi.rogue.ssid': 'eduroam',
                    'wifi.rogue.encryption': 'enterprise',
                    'wifi.rogue.passpoint': 'true',
                    'wifi.rogue.passpoint.realms': 'eduroam.org',
                    'wifi.rogue.passpoint.mccmnc': ''
                }
            },
            {
                name: 'OWE / Enhanced Open',
                description: 'Run an Opportunistic Wireless Encryption network.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'owe'
                }
            },
            {
                name: 'Captive portal',
                description: 'Open AP with the built-in captive portal (set an existing directory).',
                fields: {
                    'wifi.rogue.ssid': 'FreeWiFi',
                    'wifi.rogue.encryption': 'open',
                    'wifi.rogue.dhcp': 'true',
                    'wifi.rogue.forward': 'false',
                    'wifi.rogue.captive_portal': '/tmp/rogue-portal'
                }
            },
            {
                name: 'Targeted SSID impersonation',
                description: 'Impersonate only selected SSIDs from the pool.',
                fields: {
                    'wifi.rogue.ssid': 'CorpWiFi',
                    'wifi.rogue.encryption': 'wpa2',
                    'wifi.rogue.password': '',
                    'wifi.rogue.pool': 'CorpWiFi,GuestNet',
                    'wifi.rogue.filter.ssid': 'CorpWiFi,GuestNet',
                    'wifi.rogue.filter.ssid.mode': 'allow'
                }
            }
        ];
    }

    private moduleFrom(session: any, name: string): any {
        if (!session || !session.modules) {
            return null;
        }
        for (let i = 0; i < session.modules.length; i++) {
            if (session.modules[i].name == name) {
                return session.modules[i];
            }
        }
        return null;
    }

    private update(session: any) {
        if (!session) {
            return;
        }
        this.session = session;

        this.aliases = {};
        if (session.lan && session.lan.hosts) {
            for (let i = 0; i < session.lan.hosts.length; i++) {
                let h = session.lan.hosts[i];
                if (h.mac && h.alias) {
                    this.aliases[String(h.mac).toUpperCase()] = h.alias;
                }
            }
        }

        this.ifaceNames = [];
        if (session.interfaces) {
            for (let i = 0; i < session.interfaces.length; i++) {
                this.ifaceNames.push(session.interfaces[i].name);
            }
        }

        let wifi = this.moduleFrom(session, 'wifi');
        let rogue = wifi && wifi.state && wifi.state.rogue ? wifi.state.rogue : null;
        if (rogue) {
            this.snapshot = this.normalizeSnapshot(rogue);
            if (!this.formLoaded) {
                this.loadFromEnv(session);
                this.formLoaded = true;
            } else {
                this.syncFromEnvIfPristine();
            }
            if (!this.snapshot.running) {
                this.starting = false;
                this.stopping = false;
                this.liveTab = 'clients';
            }
            this.refreshDerived();
        }
    }

    private normalizeSnapshot(rogue: any): RogueSnapshot {
        let snap: any = Object.assign({}, this.emptySnapshot(), rogue || {});
        if (!snap.clients) { snap.clients = []; }
        if (!snap.ssids) { snap.ssids = []; }
        if (!snap.findings) { snap.findings = {}; }
        let findings = snap.findings;
        if (!findings.credentials) { findings.credentials = []; }
        if (!findings.identities) { findings.identities = []; }
        if (!findings.wpa3) { findings.wpa3 = []; }
        if (!findings.bypasses) { findings.bypasses = []; }
        if (!findings.passpoint) { findings.passpoint = []; }
        if (!findings.leases) { findings.leases = []; }
        if (!findings.handshakes) { findings.handshakes = []; }
        return snap;
    }

    private updateEvents(events: any[]) {
        if (!events) {
            this.rogueEvents = [];
            return;
        }
        let out: any[] = [];
        for (let i = 0; i < events.length; i++) {
            let ev = events[i];
            if (ev && ev.tag && (ev.tag.indexOf('wifi.rogue.') === 0 || ev.tag == 'wifi.client.handshake')) {
                out.push(ev);
            }
        }
        out.reverse();
        this.rogueEvents = out;
    }

    loadFromEnv(session?: any, quiet: boolean = false) {
        let sess = session || this.session || this.api.session;
        if (!sess || !sess.env || !sess.env.data) {
            return;
        }
        let env = sess.env.data;
        let cfg = this.defaultCfg();
        for (let i = 0; i < this.cfgKeys.length; i++) {
            let key = this.cfgKeys[i];
            if (env[key] !== undefined && env[key] !== null) {
                cfg[key] = String(env[key]);
            }
        }
        // reflect the effective default interface when wifi.interface is unset
        if (String(cfg['wifi.interface'] || '') === '' && sess.interface && sess.interface.hostname) {
            cfg['wifi.interface'] = sess.interface.hostname;
        }
        this.cfg = cfg;
        this.touched = false;
        if (!quiet) {
            this.error = '';
            this.status = '';
        }
        this.refreshDerived();
    }

    // Keep idle form fields in sync with the current environment (for
    // example after switching wifi.interface from the CLI or Advanced page)
    // as long as the operator has not edited the form.
    private syncFromEnvIfPristine() {
        if (this.touched || this.snapshot.running || this.starting || this.stopping) {
            return;
        }
        if (!this.session || !this.session.env || !this.session.env.data) {
            return;
        }
        let env = this.session.env.data;
        for (let i = 0; i < this.cfgKeys.length; i++) {
            let key = this.cfgKeys[i];
            if (env[key] !== undefined && env[key] !== null) {
                let expected = String(env[key]);
                if (key == 'wifi.interface' && expected === '' && this.session.interface && this.session.interface.hostname) {
                    expected = this.session.interface.hostname;
                }
                if (String(this.cfg[key]) != expected) {
                    this.loadFromEnv(this.session, true);
                    return;
                }
            }
        }
    }

    reloadFromEnv() {
        this.loadFromEnv();
        this.status = 'Parameters reloaded from the current session.';
    }

    interfacePlaceholder(): string {
        let name = this.session && this.session.interface ? this.session.interface.hostname : '';
        return name ? 'default session interface (' + name + ')' : 'default session interface';
    }

    openConfig() {
        this.loadFromEnv(this.session);
        if (this.snapshot.running && this.snapshot.interface) {
            // while running, wifi.interface can temporarily point at the active
            // monitor vif; show the operator-selected interface instead
            this.cfg['wifi.interface'] = this.snapshot.interface;
            this.refreshDerived();
        }
        this.liveTab = 'config';
        this.error = '';
        this.status = '';
    }

    closeConfig() {
        this.liveTab = 'clients';
        this.touched = false;
        this.error = '';
        this.status = '';
        this.loadFromEnv(this.session, true);
    }

    applyPreset(preset: RoguePreset) {
        let cfg = this.defaultCfg();
        cfg['wifi.interface'] = this.cfg['wifi.interface'] || '';
        cfg['wifi.handshakes.file'] = this.cfg['wifi.handshakes.file'] || cfg['wifi.handshakes.file'];
        let keys = Object.keys(preset.fields);
        for (let i = 0; i < keys.length; i++) {
            cfg[keys[i]] = String(preset.fields[keys[i]]);
        }
        this.cfg = cfg;
        this.touched = true;
        this.error = '';
        this.status = 'Preset loaded: ' + preset.name;
        this.refreshDerived();
    }

    updateField(key: string, value: any) {
        this.cfg[key] = value === null || value === undefined ? '' : String(value);
        this.onFormChange();
    }

    setBool(key: string, value: boolean) {
        this.cfg[key] = value ? 'true' : 'false';
        this.onFormChange();
    }

    setBoolFromEvent(key: string, event: any) {
        let checked = !!(event && event.target && event.target.checked);
        this.setBool(key, checked);
    }

    setStopCompetingFromEvent(event: any) {
        this.stopCompeting = !!(event && event.target && event.target.checked);
        this.refreshDerived();
    }

    onFormChange() {
        this.touched = true;
        this.error = '';
        this.status = '';
        this.refreshDerived();
    }

    isTrue(value: any): boolean {
        return String(value).toLowerCase() === 'true';
    }

    encryption(): string {
        return String(this.cfg['wifi.rogue.encryption'] || 'open');
    }

    showPasswordField(): boolean {
        let enc = this.encryption();
        return enc == 'wpa2' || enc == 'wpa3' || enc == 'wpa3-only';
    }

    showWpa3Fields(): boolean {
        let enc = this.encryption();
        return enc == 'wpa3' || enc == 'wpa3-only';
    }

    showEnterpriseFields(): boolean {
        return this.encryption() == 'enterprise';
    }

    showPasspointFields(): boolean {
        return this.encryption() == 'enterprise' && this.isTrue(this.cfg['wifi.rogue.passpoint']);
    }

    showOweField(): boolean {
        return this.encryption() == 'open' || this.encryption() == 'owe';
    }

    private addUnique(list: string[], msg: string) {
        if (list.indexOf(msg) == -1) {
            list.push(msg);
        }
    }

    private isKnownInterface(name: string): boolean {
        for (let i = 0; i < this.ifaceNames.length; i++) {
            if (this.ifaceNames[i] == name) {
                return true;
            }
        }
        return false;
    }

    private isValidCIDR(value: string): boolean {
        let parts = value.split('/');
        if (parts.length != 2) {
            return false;
        }
        let octets = parts[0].split('.');
        if (octets.length != 4) {
            return false;
        }
        for (let i = 0; i < octets.length; i++) {
            if (!/^[0-9]+$/.test(octets[i])) {
                return false;
            }
            let n = parseInt(octets[i], 10);
            if (n < 0 || n > 255) {
                return false;
            }
        }
        if (!/^[0-9]+$/.test(parts[1])) {
            return false;
        }
        let bits = parseInt(parts[1], 10);
        return bits >= 0 && bits <= 32;
    }

    private isValidMac(value: string): boolean {
        return /^([0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$/.test(value);
    }

    private quoteVal(value: any): string | null {
        let s = value === null || value === undefined ? '' : String(value);
        if (s == '') {
            return '""';
        }
        if (s.indexOf('\n') >= 0 || s.indexOf('\r') >= 0) {
            return null;
        }
        let hasSemi = s.indexOf(';') >= 0;
        let hasDouble = s.indexOf('"') >= 0;
        let hasSingle = s.indexOf("'") >= 0;
        if (hasDouble && hasSingle) {
            return null;
        }
        let needsQuote = hasSemi || hasDouble || hasSingle || s != s.trim() || s.indexOf(' ') >= 0 || s.indexOf('\t') >= 0;
        if (!needsQuote) {
            return s;
        }
        if (!hasDouble) {
            return '"' + s + '"';
        }
        if (!hasSingle) {
            return "'" + s + "'";
        }
        return null;
    }

    private buildSetCommands(): string[] {
        let cmds: string[] = [];
        for (let i = 0; i < this.cfgKeys.length; i++) {
            let key = this.cfgKeys[i];
            let value = this.quoteVal(this.cfg[key]);
            if (value !== null) {
                cmds.push('set ' + key + ' ' + value);
            }
        }
        return cmds;
    }

    refreshDerived() {
        let errors: string[] = [];
        let checks: any[] = [];
        let supported = !!this.snapshot.supported;
        let enc = this.encryption();

        checks.push({
            label: 'Platform',
            ok: supported,
            level: supported ? 'ok' : 'error',
            detail: supported ? 'Linux monitor/injection support available' : 'wifi.rogue is only supported on Linux'
        });

        if (!supported) {
            this.validationErrors = [];
            this.checks = checks;
            this.operatorWarning = false;
            this.commandPreview = '';
            return;
        }

        let competing = !!this.snapshot.recon_running || !!this.snapshot.bruteforce_running;
        if (!competing) {
            checks.push({ label: 'Radio ownership', ok: true, level: 'ok', detail: 'wifi.recon and wifi.bruteforce are off' });
        } else if (this.stopCompeting) {
            checks.push({ label: 'Radio ownership', ok: true, level: 'warn', detail: 'wifi.recon and/or wifi.bruteforce will be stopped before starting' });
        } else {
            checks.push({ label: 'Radio ownership', ok: false, level: 'error', detail: 'wifi.recon and/or wifi.bruteforce are running and must be stopped first' });
            this.addUnique(errors, 'wifi.recon and/or wifi.bruteforce must be off (enable "Stop competing modules" or stop them manually)');
        }

        let iface = String(this.cfg['wifi.interface'] || '');
        let currentIface = this.session && this.session.interface ? this.session.interface.hostname : '';
        if (!iface) {
            checks.push({ label: 'Interface', ok: true, level: 'ok', detail: 'Default session interface' + (currentIface ? ' (' + currentIface + ')' : '') });
        } else if (this.isKnownInterface(iface)) {
            checks.push({ label: 'Interface', ok: true, level: 'ok', detail: iface });
        } else if (/^usb([0-9]+|:[0-9a-fA-F:]+)$/i.test(iface)) {
            checks.push({ label: 'Interface', ok: true, level: 'ok', detail: 'USB radio selector ' + iface });
        } else {
            checks.push({ label: 'Interface', ok: false, level: 'warn', detail: 'Interface not listed in this session; verify it exists on the bettercap host' });
        }

        this.operatorWarning = !iface || (!!currentIface && iface == currentIface);
        if (this.operatorWarning) {
            checks.push({
                label: 'Operator connection',
                ok: true,
                level: 'warn',
                detail: 'Selected interface matches the session interface. If your browser reaches bettercap through it, the UI connection will drop when the rogue AP starts.'
            });
        }

        let validEnc = ['open', 'wpa2', 'wpa3', 'wpa3-only', 'enterprise', 'owe'];
        if (validEnc.indexOf(enc) == -1) {
            this.addUnique(errors, 'wifi.rogue.encryption: invalid security mode "' + enc + '"');
        }

        let bssid = String(this.cfg['wifi.rogue.bssid'] || '').trim();
        if (bssid != '' && !this.isValidMac(bssid)) {
            this.addUnique(errors, 'wifi.rogue.bssid: expected a MAC address like aa:bb:cc:dd:ee:ff');
        }

        let channelStr = String(this.cfg['wifi.rogue.channel'] || '0').trim();
        if (!/^[0-9]+$/.test(channelStr)) {
            this.addUnique(errors, 'wifi.rogue.channel: expected 0 (keep current) or a channel number');
        } else {
            let ch = parseInt(channelStr, 10);
            if (ch < 0 || ch > 233) {
                this.addUnique(errors, 'wifi.rogue.channel: channel must be between 0 and 233');
            }
        }

        let subnet = String(this.cfg['wifi.rogue.subnet'] || '').trim();
        if (subnet == '' || !this.isValidCIDR(subnet)) {
            this.addUnique(errors, 'wifi.rogue.subnet: expected an IPv4 CIDR like 10.0.0.0/24');
        }

        let routes = String(this.cfg['wifi.rogue.dhcp.routes'] || '').split(',');
        for (let i = 0; i < routes.length; i++) {
            let route = routes[i].trim();
            if (route != '' && !this.isValidCIDR(route)) {
                this.addUnique(errors, 'wifi.rogue.dhcp.routes: invalid CIDR "' + route + '"');
            }
        }

        let captive = String(this.cfg['wifi.rogue.captive_portal'] || '').trim();
        if (captive != '' && !this.isTrue(this.cfg['wifi.rogue.dhcp'])) {
            this.addUnique(errors, 'wifi.rogue.captive_portal requires wifi.rogue.dhcp on');
        }
        if (captive != '') {
            checks.push({ label: 'Captive portal', ok: true, level: 'warn', detail: 'Path "' + captive + '" must be an existing directory on the bettercap host' });
        }

        let poolCreds = String(this.cfg['wifi.rogue.pool.creds'] || '').split(',');
        for (let i = 0; i < poolCreds.length; i++) {
            let entry = poolCreds[i].trim();
            if (entry == '') {
                continue;
            }
            let idx = entry.indexOf(':');
            if (idx <= 0 || idx == entry.length - 1) {
                this.addUnique(errors, 'wifi.rogue.pool.creds: invalid entry "' + entry + '" (expected ssid:password)');
            }
        }

        let ois = String(this.cfg['wifi.rogue.passpoint.ois'] || '').split(',');
        for (let i = 0; i < ois.length; i++) {
            let oi = ois[i].trim();
            if (oi == '') {
                continue;
            }
            if (!/^[0-9a-fA-F]+$/.test(oi) || oi.length < 6 || oi.length > 10 || oi.length % 2 != 0) {
                this.addUnique(errors, 'wifi.rogue.passpoint.ois: invalid OI "' + oi + '" (expected 3-5 bytes hex)');
            }
        }

        let mccmnc = String(this.cfg['wifi.rogue.passpoint.mccmnc'] || '').trim();
        if (mccmnc != '' && !/^[0-9]{5,6}$/.test(mccmnc)) {
            this.addUnique(errors, 'wifi.rogue.passpoint.mccmnc: expected 5 or 6 digits');
        }

        let reason = String(this.cfg['wifi.rogue.deauth.reason'] || '').trim();
        if (!/^[0-9]+$/.test(reason)) {
            this.addUnique(errors, 'wifi.rogue.deauth.reason: expected a numeric reason code');
        } else if (parseInt(reason, 10) < 0 || parseInt(reason, 10) > 65535) {
            this.addUnique(errors, 'wifi.rogue.deauth.reason: expected a value between 0 and 65535');
        }

        if (enc == 'wpa3' || enc == 'wpa3-only') {
            let wl = String(this.cfg['wifi.rogue.wpa3.wordlist'] || '').trim();
            if (wl == '') {
                checks.push({ label: 'WPA3 dictionary', ok: true, level: 'warn', detail: 'No wordlist set; only clients that complete SAE with the configured password are reported' });
            } else {
                checks.push({ label: 'WPA3 dictionary', ok: true, level: 'ok', detail: wl + ' (must be readable on the bettercap host)' });
            }
        }

        if (enc == 'wpa2' && String(this.cfg['wifi.rogue.password'] || '') == '') {
            checks.push({ label: 'WPA2 mode', ok: true, level: 'warn', detail: 'No password set: the rogue captures half handshakes instead of offering a working connection' });
        }

        for (let i = 0; i < this.cfgKeys.length; i++) {
            let key = this.cfgKeys[i];
            let value = String(this.cfg[key] === null || this.cfg[key] === undefined ? '' : this.cfg[key]);
            if (value.indexOf('\n') >= 0 || value.indexOf('\r') >= 0) {
                this.addUnique(errors, key + ': newlines are not allowed in parameter values');
            }
            if (value.indexOf('"') >= 0 && value.indexOf("'") >= 0) {
                this.addUnique(errors, key + ': values containing both single and double quotes are not supported by the command parser');
            }
        }

        this.validationErrors = errors;
        this.checks = checks;

        let preview: string[] = [];
        if (this.snapshot.running) {
            preview.push('wifi.rogue off');
        }
        if (this.stopCompeting) {
            if (this.snapshot.recon_running) { preview.push('wifi.recon off'); }
            if (this.snapshot.bruteforce_running) { preview.push('wifi.bruteforce off'); }
        }
        preview = preview.concat(this.buildSetCommands());
        preview.push('wifi.rogue on');
        this.commandPreview = preview.join('\n');
    }

    private extractError(err: any): string {
        if (!err) {
            return 'Unknown error';
        }
        if (typeof err.error === 'string' && err.error.trim() != '') {
            return err.error.trim();
        }
        if (err.error && err.error.error) {
            return String(err.error.error);
        }
        if (err.message) {
            return String(err.message);
        }
        return String(err);
    }

    private runCommandAt(cmds: string[], idx: number, onDone: () => void) {
        if (idx >= cmds.length) {
            onDone();
            return;
        }
        this.api.cmd(cmds[idx], true).subscribe(
            (res: any) => {
                this.runCommandAt(cmds, idx + 1, onDone);
            },
            (err: any) => {
                this.starting = false;
                this.stopping = false;
                this.error = this.extractError(err);
                this.status = '';
            }
        );
    }

    start(restart: boolean = false) {
        if (this.starting || this.stopping) {
            return;
        }
        this.refreshDerived();
        if (!this.snapshot.supported) {
            this.error = 'wifi.rogue is only supported on Linux';
            return;
        }
        if (this.validationErrors.length > 0) {
            this.error = 'Fix the validation errors before starting the rogue AP.';
            return;
        }
        if (!this.stopCompeting && (this.snapshot.recon_running || this.snapshot.bruteforce_running)) {
            this.error = 'wifi.recon and/or wifi.bruteforce are running and must be stopped first.';
            return;
        }

        let willStopRogue = this.snapshot.running || restart;
        let stopRecon = this.stopCompeting && this.snapshot.recon_running;
        let stopBrute = this.stopCompeting && this.snapshot.bruteforce_running;
        let actions: string[] = [];
        if (willStopRogue) { actions.push('restart the rogue AP'); }
        if (stopRecon) { actions.push('stop wifi.recon'); }
        if (stopBrute) { actions.push('stop wifi.bruteforce'); }
        if (actions.length > 0) {
            if (!confirm('This will ' + actions.join(', ') + '. Continue?')) {
                return;
            }
        }
        if (this.operatorWarning) {
            if (!confirm('The selected wireless interface is the current session interface. If your browser reaches bettercap through it, the UI connection will be lost when the rogue AP starts. Continue anyway?')) {
                return;
            }
        }

        let cmds: string[] = [];
        if (willStopRogue) {
            cmds.push('wifi.rogue off');
        }
        if (stopRecon) {
            cmds.push('wifi.recon off');
        }
        if (stopBrute) {
            cmds.push('wifi.bruteforce off');
        }
        cmds = cmds.concat(this.buildSetCommands());
        cmds.push('wifi.rogue on');

        this.starting = true;
        this.error = '';
        this.status = willStopRogue ? 'Restarting rogue AP...' : 'Starting rogue AP...';
        this.runCommandAt(cmds, 0, () => {
            this.starting = false;
            this.touched = false;
            this.liveTab = 'clients';
            this.status = willStopRogue ? 'Rogue AP restart requested.' : 'Rogue AP start requested.';
        });
    }

    stop() {
        if (this.stopping || this.starting) {
            return;
        }
        this.stopping = true;
        this.error = '';
        this.status = 'Stopping rogue AP...';
        this.api.cmd('wifi.rogue off', true).subscribe(
            (res: any) => {
                this.stopping = false;
                this.status = 'Rogue AP stopped.';
                this.liveTab = 'clients';
            },
            (err: any) => {
                this.stopping = false;
                this.error = this.extractError(err);
                this.status = '';
            }
        );
    }

    private runAction(cmd: string, okMsg: string) {
        this.error = '';
        this.status = '';
        this.api.cmd(cmd, true).subscribe(
            (res: any) => {
                this.status = okMsg;
            },
            (err: any) => {
                this.error = this.extractError(err);
            }
        );
    }

    deauth(client: any) {
        this.runAction('wifi.rogue.deauth ' + client.mac, 'Deauth sent to ' + client.mac);
    }

    btm(client: any) {
        this.runAction('wifi.rogue.btm ' + client.mac, 'BTM steering sent to ' + client.mac);
    }

    copy(text: string, label?: string) {
        if (!text) {
            return;
        }
        this.clipboard.copy(text);
        this.status = 'Copied ' + (label ? label : text) + ' to clipboard.';
    }

    aliasFor(mac: string): string {
        if (!mac) {
            return '';
        }
        return this.aliases[String(mac).toUpperCase()] || '';
    }

    timeLabel(value: string): string {
        if (!value) {
            return '-';
        }
        let d = new Date(value);
        if (isNaN(d.getTime()) || d.getFullYear() < 2000) {
            return '-';
        }
        return d.toLocaleTimeString();
    }

    findingsTotal(): number {
        let f = this.snapshot.findings;
        if (!f) {
            return 0;
        }
        return (f.credentials ? f.credentials.length : 0) +
            (f.identities ? f.identities.length : 0) +
            (f.wpa3 ? f.wpa3.length : 0) +
            (f.bypasses ? f.bypasses.length : 0) +
            (f.passpoint ? f.passpoint.length : 0) +
            (f.leases ? f.leases.length : 0) +
            (f.handshakes ? f.handshakes.length : 0);
    }

    hasFindings(): boolean {
        return this.findingsTotal() > 0;
    }

    secretKey(section: string, index: number, field: string): string {
        return section + ':' + index + ':' + field;
    }

    isRevealed(key: string): boolean {
        return !!this.revealed[key];
    }

    toggleReveal(key: string) {
        this.revealed[key] = !this.revealed[key];
    }

    secretDisplay(value: string, key: string): string {
        if (value === null || value === undefined || value === '') {
            return '-';
        }
        if (this.isRevealed(key)) {
            return String(value);
        }
        return '••••••••';
    }

    joinIds(ids: number[]): string {
        if (!ids || ids.length == 0) {
            return '-';
        }
        return ids.join(', ');
    }

    downloadHandshake(filePath: string) {
        if (!filePath) {
            return;
        }
        this.api.readFile(filePath).subscribe(
            (val: any) => {
                let parts = filePath.split('/');
                let fileName = parts[parts.length - 1];
                let file = new File([val], fileName, { type: 'application/octet-stream' });
                let url = window['URL'] || window['webkitURL'];
                let downloadLink = document.createElement('a');
                downloadLink.href = url.createObjectURL(file);
                downloadLink.target = '_self';
                downloadLink.download = fileName;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
            },
            (err: any) => {
                this.error = this.extractError(err);
            }
        );
    }
}
