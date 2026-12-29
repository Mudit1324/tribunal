'use client';

import React, { useState } from 'react';
import { Role } from '@/config/models';

const ADVOCATE_ROLES: Role[] = ['jon-snow', 'tyrion-lannister', 'daenerys-targaryen', 'grey-worm'];
const JUDGE_ROLES: Role[] = ['judge-a', 'judge-b', 'judge-c'];

const ROLE_TITLES: Record<Role, string> = {
  'jon-snow': 'Jon Snow (The Reluctant Protector)',
  'tyrion-lannister': 'Tyrion Lannister (The Strategist)',
  'daenerys-targaryen': 'Daenerys Targaryen (The Betrayed Queen)',
  'grey-worm': 'Grey Worm (The Soldier of Justice)',
  'judge-a': 'Judge A — Duty and Right (Kant)',
  'judge-b': 'Judge B — Harm and Liberty (Mill)',
  'judge-c': 'Judge C — Power and Responsibility (Arendt)',
};

export default function Home() {
  const [version, setVersion] = useState<'version1' | 'version2'>('version1');
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [currentStep, setCurrentStep] = useState<string>('');
  const [advocateOutputs, setAdvocateOutputs] = useState<Record<string, any>>({});
  const [judgeOutputs, setJudgeOutputs] = useState<Record<string, any>>({});
  const [protocolCalls, setProtocolCalls] = useState<any[]>([]);
  const [userVerdict, setUserVerdict] = useState<'JUSTIFIED' | 'NOT JUSTIFIED' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runHearing = async () => {
    setStatus('running');
    setErrorMessage(null);
    setAdvocateOutputs({});
    setJudgeOutputs({});
    setProtocolCalls([]);
    setUserVerdict(null);

    const newAdvocateOutputs: Record<string, any> = {};
    const calls: any[] = [];

    try {
      // Phase 1: Advocates in sequence
      for (const role of ADVOCATE_ROLES) {
        setCurrentStep(`Running Advocate: ${ROLE_TITLES[role]}...`);
        const res = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version, role }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed on role ${role}`);
        }

        newAdvocateOutputs[role] = data.output;
        setAdvocateOutputs({ ...newAdvocateOutputs });
        calls.push({
          role,
          model: data.model,
          prompt: data.prompt,
          output: data.output,
          valid: data.valid,
          inputTokens: data.inputTokens,
          outputTokens: data.outputTokens,
        });
        setProtocolCalls([...calls]);
      }

      // Phase 2: Judges in sequence
      const newJudgeOutputs: Record<string, any> = {};
      for (const role of JUDGE_ROLES) {
        setCurrentStep(`Running Judge: ${ROLE_TITLES[role]}...`);
        const res = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version, role, advocateOutputs: newAdvocateOutputs }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed on role ${role}`);
        }

        newJudgeOutputs[role] = data.output;
        setJudgeOutputs({ ...newJudgeOutputs });
        calls.push({
          role,
          model: data.model,
          prompt: data.prompt,
          output: data.output,
          valid: data.valid,
          inputTokens: data.inputTokens,
          outputTokens: data.outputTokens,
        });
        setProtocolCalls([...calls]);
      }

      setStatus('completed');
      setCurrentStep('Hearing completed successfully.');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'An error occurred during the hearing.');
    }
  };

  const downloadJson = (filename: string, data: any) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadProtocol = () => {
    downloadJson('protocol.json', {
      case: 'TRB-JS-001',
      version,
      timestamp: new Date().toISOString(),
      calls: protocolCalls,
    });
  };

  const handleDownloadBudget = () => {
    const agents = protocolCalls.map((c) => ({
      role: c.role,
      model: c.model,
      inputTokens: c.inputTokens,
      outputTokens: c.outputTokens,
      totalTokens: c.inputTokens + c.outputTokens,
    }));

    const totalInput = agents.reduce((sum, a) => sum + a.inputTokens, 0);
    const totalOutput = agents.reduce((sum, a) => sum + a.outputTokens, 0);

    downloadJson('budget.json', {
      case: 'TRB-JS-001',
      version,
      timestamp: new Date().toISOString(),
      agents,
      totals: {
        inputTokens: totalInput,
        outputTokens: totalOutput,
        totalTokens: totalInput + totalOutput,
      },
    });
  };

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-amber-500">The Tribunal</h1>
          <p className="text-lg text-slate-400 mt-2">
            Case TRB-JS-001 · <em>Was Jon Snow justified in killing Daenerys Targaryen?</em>
          </p>
        </header>

        {/* Controls */}
        <div className="bg-slate-800/60 p-6 rounded-xl border border-slate-700/60 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <label className="text-sm font-medium text-slate-300">Version:</label>
            <select
              value={version}
              onChange={(e) => setVersion(e.target.value as 'version1' | 'version2')}
              disabled={status === 'running'}
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="version1">Version 1 (All 7 roles on 1 model)</option>
              <option value="version2">Version 2 (7 distinct models)</option>
            </select>
          </div>

          <button
            onClick={runHearing}
            disabled={status === 'running'}
            className="w-full md:w-auto bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 text-slate-950 font-semibold px-8 py-3 rounded-lg shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            {status === 'running' ? 'Running Hearing...' : 'Run Hearing'}
          </button>
        </div>

        {/* Status / Progress */}
        {status === 'running' && (
          <div className="bg-amber-950/40 border border-amber-600/40 p-4 rounded-lg flex items-center gap-4 text-amber-300">
            <div className="animate-spin h-5 w-5 border-2 border-amber-400 border-t-transparent rounded-full" />
            <p className="font-medium">{currentStep}</p>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-950/50 border border-red-800 p-4 rounded-lg text-red-200">
            <p className="font-semibold">Error:</p>
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Phase 1: Advocates */}
        {Object.keys(advocateOutputs).length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-200 border-b border-slate-800 pb-2">
              Phase 1: Advocate Arguments
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ADVOCATE_ROLES.map((role) => {
                const out = advocateOutputs[role];
                if (!out) return null;
                return (
                  <div key={role} className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-6 shadow-md space-y-4">
                    <h3 className="text-lg font-bold text-amber-400">{ROLE_TITLES[role]}</h3>
                    <p className="text-sm text-slate-300">
                      <strong className="text-slate-100">Position:</strong> {out.position}
                    </p>
                    <div>
                      <strong className="text-sm text-slate-100">Argument Points:</strong>
                      <ol className="list-decimal list-inside text-sm text-slate-300 mt-1 space-y-1">
                        {out.argument?.map((pt: string, idx: number) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ol>
                    </div>
                    {out.strongestPointAgainst && (
                      <div className="bg-slate-900/50 p-3 rounded-lg text-xs space-y-1 text-slate-300">
                        <div><strong>Strongest Point Against:</strong> {out.strongestPointAgainst.statement}</div>
                        <div><strong>Answer:</strong> {out.strongestPointAgainst.answer}</div>
                      </div>
                    )}
                    <p className="text-xs text-slate-400">
                      <strong>Doubt:</strong> {out.doubt}
                    </p>
                    <blockquote className="border-l-2 border-amber-500/60 pl-3 italic text-xs text-slate-300">
                      &quot;{out.closing}&quot;
                    </blockquote>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Phase 2: Judges */}
        {Object.keys(judgeOutputs).length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-200 border-b border-slate-800 pb-2">
              Phase 2: Independent Judge Rulings
            </h2>
            <p className="text-sm text-slate-400">
              Each judge evaluated the case independently without seeing other judges&apos; rulings.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {JUDGE_ROLES.map((role) => {
                const out = judgeOutputs[role];
                if (!out) return null;
                const isJustified = out.verdict === 'JUSTIFIED';
                return (
                  <div key={role} className="bg-slate-800/90 border border-slate-700 rounded-xl p-6 shadow-xl flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-200">{ROLE_TITLES[role]}</h3>
                        <span
                          className={`px-3 py-1 text-xs font-extrabold rounded-full ${
                            isJustified ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' : 'bg-rose-950 text-rose-400 border border-rose-700'
                          }`}
                        >
                          {out.verdict}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        <strong>Main Principle:</strong> {out.mainPrinciple}
                      </p>
                      <div>
                        <strong className="text-xs text-slate-200">Reasons:</strong>
                        <ul className="list-disc list-inside text-xs text-slate-300 mt-1 space-y-1">
                          {out.reasons?.map((r: string, idx: number) => (
                            <li key={idx}>{r}</li>
                          ))}
                        </ul>
                      </div>
                      {out.strongestObjection && (
                        <div className="bg-slate-900/60 p-3 rounded-lg text-xs space-y-1 text-slate-300">
                          <div><strong>Strongest Objection:</strong> {out.strongestObjection.statement}</div>
                          <div><strong>Answer:</strong> {out.strongestObjection.answer}</div>
                        </div>
                      )}
                      <p className="text-xs text-slate-400">
                        <strong>Doubt:</strong> {out.doubt}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Your Verdict & Downloads */}
        {Object.keys(judgeOutputs).length === 3 && (
          <section className="bg-slate-800/80 border border-slate-700 rounded-xl p-8 space-y-6 shadow-xl">
            <h2 className="text-2xl font-bold text-amber-400">Your Final Judgment</h2>
            <p className="text-sm text-slate-300">
              Having reviewed the arguments and the independent judge rulings, what is your judgment?
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setUserVerdict('JUSTIFIED')}
                className={`px-6 py-3 rounded-lg font-bold text-sm transition-all ${
                  userVerdict === 'JUSTIFIED'
                    ? 'bg-emerald-600 text-white shadow-lg ring-2 ring-emerald-400'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                }`}
              >
                JUSTIFIED
              </button>
              <button
                onClick={() => setUserVerdict('NOT JUSTIFIED')}
                className={`px-6 py-3 rounded-lg font-bold text-sm transition-all ${
                  userVerdict === 'NOT JUSTIFIED'
                    ? 'bg-rose-600 text-white shadow-lg ring-2 ring-rose-400'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                }`}
              >
                NOT JUSTIFIED
              </button>
            </div>

            {userVerdict && (
              <div className="p-4 bg-slate-900/60 border border-slate-700 rounded-lg text-sm text-amber-300">
                Recorded your verdict: <strong>{userVerdict}</strong>. The final judgment stays with you.
              </div>
            )}

            <div className="border-t border-slate-700 pt-6 flex flex-wrap gap-4">
              <button
                onClick={handleDownloadProtocol}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-5 py-2.5 rounded-lg text-sm transition-all"
              >
                Download protocol.json
              </button>
              <button
                onClick={handleDownloadBudget}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-5 py-2.5 rounded-lg text-sm transition-all"
              >
                Download budget.json
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
