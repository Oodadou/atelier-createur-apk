/* Bluetooth (BLE, 9.42) : lire un montage de l'appli (pH-mètre de poche, humidimètre à bois) qui parle le service « UART Nordic ».
   Navigateur Chrome, Edge ou Opera (PC, Android) : Web Bluetooth. Appli Android : extension @capacitor-community/bluetooth-le.
   Le montage envoie des lignes de texte « cle=valeur … » (par morceaux de 20 octets) ; l'appli peut lui écrire de courtes commandes. */
(function (G) {
  "use strict";
  const NUS = "6e400001-b5a3-f393-e0a9-e50e24dcca9e", RX = "6e400002-b5a3-f393-e0a9-e50e24dcca9e", TX = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";
  const natif = () => { const C = G.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.BluetoothLe); };
  const web = () => !!(G.navigator && G.navigator.bluetooth && G.isSecureContext !== false);
  // "natif" (appli Android), "web" (navigateur), "" (indisponible : Firefox, Safari, iPhone, ancienne appli…)
  function dispo() { return natif() ? "natif" : web() ? "web" : ""; }
  const hex = (u8) => Array.from(u8).map((b) => b.toString(16).padStart(2, "0")).join("");
  const deHex = (h) => { const o = [], t = String(h || "").replace(/[^0-9a-f]/gi, ""); for (let i = 0; i + 1 < t.length; i += 2) o.push(parseInt(t.slice(i, i + 2), 16)); return new Uint8Array(o); };
  // morceaux reçus → lignes complètes
  function lignes(onLigne) {
    const dec = new TextDecoder(); let buf = "";
    return (u8) => { buf += dec.decode(u8, { stream: true }); let i; while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (l) onLigne(l); } if (buf.length > 4000) buf = ""; };
  }
  // « app=ph ph=7.21 t=24.5 » → { app: "ph", ph: "7.21", t: "24.5" }
  function parse(l) { const o = {}; String(l || "").split(/\s+/).forEach((t) => { const m = /^([a-z_0-9]+)=(.*)$/i.exec(t); if (m) o[m[1].toLowerCase()] = m[2].slice(0, 60); }); return o; }
  async function connecte(o) {
    o = o || {};
    const recoit = lignes((l) => { if (o.onLigne) o.onLigne(l, parse(l)); }), enc = new TextEncoder();
    if (natif()) {
      const B = G.Capacitor.Plugins.BluetoothLe;
      await B.initialize({ androidNeverForLocation: true });
      try { const e = await B.isEnabled(); if (e && e.value === false) { try { await B.requestEnable(); } catch (er) { throw new Error("Bluetooth du téléphone éteint : l'allumer puis réessayer."); } } } catch (er) { if (/éteint/.test(er.message)) throw er; }
      const d = await B.requestDevice({ namePrefix: "Oodadou", optionalServices: [NUS] });   // fenêtre de l'appli : appareils proches
      const id = d.deviceId, cle = "notification|" + id + "|" + NUS + "|" + TX;
      const lFin = await B.addListener("disconnected|" + id, () => { if (o.onFin) o.onFin(); });
      await B.connect({ deviceId: id, timeout: 15000 });
      const lNot = await B.addListener(cle, (ev) => recoit(typeof (ev && ev.value) === "string" ? deHex(ev.value) : new Uint8Array(0)));
      await B.startNotifications({ deviceId: id, service: NUS, characteristic: TX });
      return { nom: d.name || "Appareil", envoie: (t) => B.write({ deviceId: id, service: NUS, characteristic: RX, value: hex(enc.encode(String(t))) }),
        ferme: async () => { try { await B.stopNotifications({ deviceId: id, service: NUS, characteristic: TX }); } catch (e) { /* déjà coupé */ } try { lNot.remove(); lFin.remove(); } catch (e) { /* rien */ } try { await B.disconnect({ deviceId: id }); } catch (e) { /* rien */ } } };
    }
    if (web()) {
      const d = await G.navigator.bluetooth.requestDevice({ filters: [{ namePrefix: "Oodadou" }, { services: [NUS] }], optionalServices: [NUS] });
      d.addEventListener("gattserverdisconnected", () => { if (o.onFin) o.onFin(); });
      const srv = await d.gatt.connect(), sv = await srv.getPrimaryService(NUS), tx = await sv.getCharacteristic(TX), rx = await sv.getCharacteristic(RX);
      tx.addEventListener("characteristicvaluechanged", (ev) => { const v = ev.target.value; recoit(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)); });
      await tx.startNotifications();
      return { nom: d.name || "Appareil", envoie: (t) => { const b = enc.encode(String(t)); return rx.writeValueWithoutResponse ? rx.writeValueWithoutResponse(b) : rx.writeValue(b); },
        ferme: async () => { try { await tx.stopNotifications(); } catch (e) { /* déjà coupé */ } try { d.gatt.disconnect(); } catch (e) { /* rien */ } } };
    }
    throw new Error("Bluetooth indisponible ici.");
  }
  G.BLEX = { dispo, connecte, parse, lignes, NUS, RX, TX };
})(window);
