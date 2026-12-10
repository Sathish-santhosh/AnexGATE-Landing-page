'use client';

import React, { useState } from 'react';
import { Calculator, ShieldAlert, CheckCircle2, Layers } from 'lucide-react';

function parseIpv4Cidr(input: string) {
  const match = input.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) return null;
  const octets = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  const prefix = Number(match[5]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) return null;

  const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const firstInt = prefix >= 31 ? netInt : (netInt + 1) >>> 0;
  const lastInt = prefix >= 31 ? bcastInt : (bcastInt - 1) >>> 0;
  const totalHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, Math.pow(2, 32 - prefix) - 2);

  const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  return {
    prefix,
    mask: toIp(maskInt),
    network: toIp(netInt),
    broadcast: toIp(bcastInt),
    range: `${toIp(firstInt)} – ${toIp(lastInt)}`,
    usableHosts: totalHosts,
  };
}

export default function PracticalLabsPanel() {
  const [cidrInput, setCidrInput] = useState('192.168.10.25/26');
  const [vlanPortA, setVlanPortA] = useState<'10' | '20'>('10');
  const [vlanPortB, setVlanPortB] = useState<'10' | '20'>('20');
  const [hasInterVlanRouter, setHasInterVlanRouter] = useState(false);

  const [ruleOrderNormal, setRuleOrderNormal] = useState(true);
  const [testPort, setTestPort] = useState<'443' | '23'>('23');

  const subnet = parseIpv4Cidr(cidrInput);
  const vlanCanTalk = vlanPortA === vlanPortB || hasInterVlanRouter;

  const firewallVerdict =
    testPort === '443'
      ? { allowed: true, reason: 'Matched Rule: ALLOW TCP 443 (HTTPS Egress)' }
      : ruleOrderNormal
      ? { allowed: false, reason: 'Matched Rule 1: DENY TCP 23 (Insecure Telnet Blocked)' }
      : { allowed: true, reason: 'WARNING: Matched Rule 1 broad ALLOW ANY before Rule 2 DENY Telnet!' };

  return (
    <section id="practical-labs" className="space-y-6 scroll-mt-24">
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#059669]">
          Hands-On Networking Exercises
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Subnetting, VLAN Segmentation &amp; Firewall Rule Workbench
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lab 1: Live IPv4 Subnetting */}
        <div className="p-6 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#1E3A8A] font-bold">
            <Calculator className="w-4 h-4" />
            <span>Exercise 01 · IPv4 &amp; Subnet Mask</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Test any IPv4 CIDR address (like <code className="text-slate-900 font-semibold">10.0.4.5/24</code> or{' '}
            <code className="text-slate-900 font-semibold">172.16.8.14/28</code>) to see subnet boundaries live.
          </p>

          <input
            type="text"
            aria-label="IPv4 CIDR input"
            value={cidrInput}
            onChange={(e) => setCidrInput(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 font-mono text-xs text-slate-900 shadow-inner"
            placeholder="192.168.10.25/26"
          />

          {subnet ? (
            <div className="p-3.5 rounded-xl glossy-inset space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Subnet Mask</span>
                <strong className="text-slate-900">{subnet.mask}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Network ID</span>
                <strong className="text-[#1E3A8A]">{subnet.network}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Usable Range</span>
                <strong className="text-[#059669]">{subnet.range}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Broadcast IP</span>
                <strong className="text-slate-800">{subnet.broadcast}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Usable Hosts</span>
                <strong className="text-slate-900">{subnet.usableHosts}</strong>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#E11D48] font-mono">Enter valid IPv4/CIDR (e.g. 192.168.1.10/24)</p>
          )}
        </div>

        {/* Lab 2: VLANs & Switch Isolation */}
        <div className="p-6 rounded-2xl cyber-card cyber-card-purple space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#7C3AED] font-bold">
            <Layers className="w-4 h-4" />
            <span>Exercise 02 · Switch VLAN Lab</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Assign switch ports to VLANs and see when hosts can communicate directly vs requiring Layer-3 routing.
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label htmlFor="vlan-port-a" className="block font-mono text-slate-600 mb-1">Port 1 (Staff PC)</label>
              <select
                id="vlan-port-a"
                value={vlanPortA}
                onChange={(e) => setVlanPortA(e.target.value as '10' | '20')}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
              >
                <option value="10">VLAN 10 (Corp)</option>
                <option value="20">VLAN 20 (Guest)</option>
              </select>
            </div>
            <div>
              <label htmlFor="vlan-port-b" className="block font-mono text-slate-600 mb-1">Port 2 (Server)</label>
              <select
                id="vlan-port-b"
                value={vlanPortB}
                onChange={(e) => setVlanPortB(e.target.value as '10' | '20')}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
              >
                <option value="10">VLAN 10 (Corp)</option>
                <option value="20">VLAN 20 (Guest)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={hasInterVlanRouter}
              onChange={(e) => setHasInterVlanRouter(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Enable Inter-VLAN Layer-3 Gateway Route</span>
          </label>

          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
              vlanCanTalk
                ? 'bg-emerald-50 border-emerald-300 text-slate-800'
                : 'bg-rose-50 border-rose-300 text-slate-800'
            }`}
          >
            <strong className="block font-mono mb-1">
              {vlanCanTalk ? 'COMMUNICATION REACHABLE' : 'ISOLATED AT LAYER 2'}
            </strong>
            {vlanPortA === vlanPortB
              ? 'Both devices share the same broadcast domain and communicate directly.'
              : hasInterVlanRouter
              ? 'Different VLANs, routed safely across the Layer-3 gateway/firewall policy.'
              : 'Different VLANs with no Layer-3 router — Guest traffic stays safely blocked from internal servers.'}
          </div>
        </div>

        {/* Lab 3: Firewall Rule Order Simulator */}
        <div className="p-6 rounded-2xl cyber-card cyber-card-red space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#E11D48] font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>Exercise 03 · Firewall Rule Order</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Firewalls match top-to-bottom first-hit wins. Swap rule order and test insecure Telnet (Port 23) vs HTTPS (443).
          </p>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg glossy-inset text-slate-800">
              {ruleOrderNormal ? 'Rule 1: DENY TCP Port 23 (Telnet)' : 'Rule 1: ALLOW ANY TCP → WAN'}
            </div>
            <div className="p-2.5 rounded-lg glossy-inset text-slate-800">
              {ruleOrderNormal ? 'Rule 2: ALLOW TCP Port 443 (HTTPS)' : 'Rule 2: DENY TCP Port 23 (Telnet)'}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRuleOrderNormal((r) => !r)}
              className="px-3 py-1.5 rounded-lg glossy-pill text-xs font-semibold text-slate-800"
            >
              Swap Rule Precedence
            </button>
            <select
              aria-label="Test protocol port"
              value={testPort}
              onChange={(e) => setTestPort(e.target.value as '443' | '23')}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
            >
              <option value="23">Send Telnet (TCP 23)</option>
              <option value="443">Send HTTPS (TCP 443)</option>
            </select>
          </div>

          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 text-slate-800 ${
              firewallVerdict.allowed
                ? ruleOrderNormal
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-amber-50 border-amber-300'
                : 'bg-rose-50 border-rose-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#059669]" />
            <span>{firewallVerdict.reason}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
