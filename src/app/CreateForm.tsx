"use client"
import React, { useState, useEffect, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import Toast from './Toast'; // Adjust the import path as necessary
import ReactGA from 'react-ga4';
import { WORD_LIST } from './wordList';

ReactGA.initialize('G-4HNF0DRJMG');

type PasswordMode = 'random' | 'passphrase' | 'easy';

// Uniform random integer in [0, max) from the browser's cryptographically
// secure source. Rejection sampling avoids modulo bias.
const secureRandomInt = (max: number): number => {
    if (max <= 0) return 0;
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let x: number;
    do {
        crypto.getRandomValues(buf);
        x = buf[0];
    } while (x >= limit);
    return x % max;
};

const pickWord = () => WORD_LIST[secureRandomInt(WORD_LIST.length)];

const LEET_MAP: Record<string, string> = {
    a: '@', e: '3', i: '1', o: '0', s: '$', t: '7', l: '1'
};

const toLeet = (text: string) =>
    text.split('').map(c => LEET_MAP[c.toLowerCase()] ?? c).join('');

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

export default function CreateForm() {

    interface optsInterface {
        az: boolean,
        AZ: boolean,
        num: boolean,
        special: boolean,
        pwLength: number,
        ambiguous: boolean
    }

    interface passphraseOptsInterface {
        wordCount: number,
        separator: string,
        capitalize: boolean,
        appendNumber: boolean
    }

    interface easyOptsInterface {
        wordCount: number,
        digitCount: number,
        capitalize: boolean,
        leetspeak: boolean
    }

    const omitAmbiguous = (seed: string) => {
        let result = seed.replace(/[loIO01]/g, '')
        return result
    }

    const generatePassword = useCallback((opts: optsInterface) => {
        let result = ''
        let AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        let az = "abcdefghijklmnopqrstuvwxyz"
        let num = "0123456789"
        let special = "!@$%&_"
        let chars = []

        if (opts.AZ) { chars.push(AZ) }
        if (opts.az) { chars.push(az) }
        if (opts.num) { chars.push(num) }
        if (opts.special) { chars.push(special) }

        let charList = chars.join("")
        if (opts.ambiguous) { charList = omitAmbiguous(charList) }
        let charListLength = charList.length
        let counter = 0
        while (counter < opts.pwLength) {
            result += charList.charAt(secureRandomInt(charListLength));
            counter += 1
        }
        return result;
    }, [])

    const generatePassphrase = useCallback((opts: passphraseOptsInterface) => {
        const words: string[] = [];
        for (let i = 0; i < opts.wordCount; i++) {
            const w = pickWord();
            words.push(opts.capitalize ? cap(w) : w);
        }
        let result = words.join(opts.separator);
        if (opts.appendNumber) {
            result += secureRandomInt(100).toString().padStart(2, '0');
        }
        return result;
    }, []);

    const generateEasy = useCallback((opts: easyOptsInterface) => {
        const words: string[] = [];
        for (let i = 0; i < opts.wordCount; i++) {
            const w = pickWord();
            words.push(opts.capitalize ? cap(w) : w);
        }
        let result = words.join('');
        if (opts.leetspeak) result = toLeet(result);
        for (let i = 0; i < opts.digitCount; i++) {
            result += secureRandomInt(10).toString();
        }
        return result;
    }, []);

    const [mode, setMode] = useState<PasswordMode>('random');

    const [passwordOpts, setPasswordOpts] = useState<optsInterface>({
        az: true,
        AZ: true,
        num: true,
        special: false,
        pwLength: 32,
        ambiguous: true
    });

    const [passphraseOpts, setPassphraseOpts] = useState<passphraseOptsInterface>({
        wordCount: 4,
        separator: '-',
        capitalize: true,
        appendNumber: true
    });

    const [easyOpts, setEasyOpts] = useState<easyOptsInterface>({
        wordCount: 2,
        digitCount: 2,
        capitalize: false,
        leetspeak: false
    });

    const [disabledOpts, setDisabledOpts] = useState<string[]>([]);
    const [toastMessage, setToastMessage] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
    const [generatedPassword, setGeneratedPassword] = useState<string>("");
    const [isBatchMode, setIsBatchMode] = useState<boolean>(false);
    const [batchCount, setBatchCount] = useState<number>(10);
    const [batchPasswords, setBatchPasswords] = useState<string[]>([]);
    const [isCustomBatch, setIsCustomBatch] = useState<boolean>(false);
    const [customBatchCount, setCustomBatchCount] = useState<number>(25);

    const generateForCurrentMode = useCallback(() => {
        if (mode === 'passphrase') return generatePassphrase(passphraseOpts);
        if (mode === 'easy') return generateEasy(easyOpts);
        return generatePassword(passwordOpts);
    }, [mode, passwordOpts, passphraseOpts, easyOpts, generatePassword, generatePassphrase, generateEasy]);

    const updateGeneratedPassword = useCallback(() => {
        const newPassword = generateForCurrentMode();
        setGeneratedPassword(newPassword);
        ReactGA.event({
            category: 'User',
            action: 'Generated Password',
            label: `Mode: ${mode}`
        });
    }, [generateForCurrentMode, mode]);

    useEffect(() => {
        updateGeneratedPassword();
    }, [updateGeneratedPassword]);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newLength = +e.target.value;
        setPasswordOpts({ ...passwordOpts, pwLength: newLength });
        ReactGA.event({
            category: 'User',
            action: 'Changed Password Length',
            label: `Length: ${newLength}`
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newLength = +e.target.value;
        setPasswordOpts({ ...passwordOpts, pwLength: newLength });
        ReactGA.event({
            category: 'User',
            action: 'Changed Password Length',
            label: `Length: ${newLength}`
        });
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, checked } = e.target;
        const updatedOpts = { ...passwordOpts, [id]: checked };
        setPasswordOpts(updatedOpts);

        const enabledOptions = Object.keys(updatedOpts).filter(key => key !== 'pwLength' && key !== 'ambiguous' && updatedOpts[key as keyof optsInterface]);

        if (enabledOptions.length === 1) {
            setDisabledOpts(enabledOptions);
            setToastMessage({ message: `The ${enabledOptions[0]} option cannot be deselected.`, type: 'error' });
        } else {
            setDisabledOpts([]);
        }

        ReactGA.event({
            category: 'User',
            action: checked ? 'Enabled Option' : 'Disabled Option',
            label: id
        });
    };

    const handleCopyPassword = () => {
        navigator.clipboard.writeText(generatedPassword);
        setToastMessage({ message: 'Password copied to clipboard!', type: 'success' });
        ReactGA.event({
            category: 'User',
            action: 'Copied Password'
        });
    };

    const generateBatchPasswords = (count: number) => {
        const actualCount = isCustomBatch ? customBatchCount : count;
        const passwords: string[] = [];
        for (let i = 0; i < actualCount; i++) {
            passwords.push(generateForCurrentMode());
        }
        setBatchPasswords(passwords);
        ReactGA.event({
            category: 'User',
            action: 'Generated Batch Passwords',
            label: `Mode: ${mode}, Count: ${actualCount}`
        });
    };

    const handleGeneratePasswordClick = () => {
        if (isBatchMode) {
            generateBatchPasswords(batchCount);
        } else {
            updateGeneratedPassword();
        }
    };

    const handleModeChange = (newMode: PasswordMode) => {
        setMode(newMode);
        setBatchPasswords([]);
        ReactGA.event({
            category: 'User',
            action: 'Changed Password Mode',
            label: newMode
        });
    };

    const handleCopyAllPasswords = () => {
        const allPasswords = batchPasswords.join('\n');
        navigator.clipboard.writeText(allPasswords);
        setToastMessage({ message: `${batchPasswords.length} passwords copied to clipboard!`, type: 'success' });
        ReactGA.event({
            category: 'User',
            action: 'Copied Batch Passwords',
            label: `Count: ${batchPasswords.length}`
        });
    };

    const handleDownloadPasswords = () => {
        const content = batchPasswords.join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `passwords_${new Date().getTime()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        ReactGA.event({
            category: 'User',
            action: 'Downloaded Batch Passwords',
            label: `Count: ${batchPasswords.length}`
        });
    };

    return (
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center generator relative gap-6">
            {toastMessage && (
                <Toast message={toastMessage.message} type={toastMessage.type} onClose={() => setToastMessage(null)} />
            )}
            <form className="panel w-full max-w-xl p-5 sm:p-6">
                {!isBatchMode && (
                    <div className="flex flex-col sm:flex-row gap-2 mb-6">
                        <input 
                            type="text" 
                            id="generatedPassword" 
                            value={generatedPassword} 
                            aria-label="Generated password" className="font-mono py-3 px-3 block w-full text-lg text-neutral-900 dark:text-neutral-50 bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500" 
                            readOnly 
                        />
                        <button
                            type="button"
                            onClick={handleCopyPassword}
                            className="btn-secondary whitespace-nowrap px-5"
                        >
                            Copy
                        </button>
                    </div>
                )}
                
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <label className="text-neutral-700 dark:text-neutral-200 font-medium">Password Style</label>
                        <div className="seg">
                            <button
                                type="button"
                                onClick={() => handleModeChange('random')}
                                aria-pressed={mode === 'random'}
                            >
                                Random
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('passphrase')}
                                aria-pressed={mode === 'passphrase'}
                            >
                                Passphrase
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('easy')}
                                aria-pressed={mode === 'easy'}
                            >
                                Easy
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <label className="text-neutral-700 dark:text-neutral-200 font-medium">Generation Mode</label>
                        <div className="seg">
                            <button
                                type="button"
                                onClick={() => setIsBatchMode(false)}
                                aria-pressed={!isBatchMode}
                            >
                                Single
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsBatchMode(true)}
                                aria-pressed={isBatchMode}
                            >
                                Batch
                            </button>
                        </div>
                    </div>
                    
                    {isBatchMode && (
                        <div className="flex items-center justify-between">
                            <label className="text-neutral-600 dark:text-neutral-400 text-sm">Quantity</label>
                            <div className="flex items-center gap-2">
                                <div className="seg">
                                    <button
                                        type="button"
                                        onClick={() => { setBatchCount(10); setIsCustomBatch(false); }}
                                        aria-pressed={batchCount === 10 && !isCustomBatch}
                                    >
                                        10
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setBatchCount(50); setIsCustomBatch(false); }}
                                        aria-pressed={batchCount === 50 && !isCustomBatch}
                                    >
                                        50
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setBatchCount(100); setIsCustomBatch(false); }}
                                        aria-pressed={batchCount === 100 && !isCustomBatch}
                                    >
                                        100
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsCustomBatch(true)}
                                        aria-pressed={isCustomBatch}
                                    >
                                        Custom
                                    </button>
                                </div>
                                {isCustomBatch && (
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        value={customBatchCount}
                                        onChange={(e) => setCustomBatchCount(Math.min(1000, Math.max(1, parseInt(e.target.value) || 1)))}
                                        className="w-20 px-2 py-1 text-sm text-neutral-900 dark:text-white bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md focus:border-emerald-600 focus:outline-none"
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </div>
                {mode === 'random' && (
                    <>
                        <div className="mt-2 mb-2">
                            <label className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">Password Length</label>
                            <div className="flex items-center">
                                <input type="number" min="8" max="256" value={passwordOpts.pwLength} onChange={handleInputChange} className="w-1/4 text-neutral-900 dark:text-white bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded mr-2 px-2 py-1" />
                                <input type="range" min="8" max="256" value={passwordOpts.pwLength} onChange={handleSliderChange} className="h-1 w-full cursor-pointer appearance-none rounded bg-neutral-200 dark:bg-neutral-700 accent-emerald-600" />
                            </div>
                        </div>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' id="az" name="a-z" className="sr-only peer" checked={passwordOpts.az} onChange={handleCheckboxChange} disabled={disabledOpts.includes('az')}></input>
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">a-z</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' id="AZ" name="A-Z" className="sr-only peer" checked={passwordOpts.AZ} onChange={handleCheckboxChange} disabled={disabledOpts.includes('AZ')}></input>
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">A-Z</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' id="num" name="0-9" className="sr-only peer" checked={passwordOpts.num} onChange={handleCheckboxChange} disabled={disabledOpts.includes('num')}></input>
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">0-9</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' id="special" name="special" className="sr-only peer" checked={passwordOpts.special} onChange={handleCheckboxChange} disabled={disabledOpts.includes('special')}></input>
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">!@$%&</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5 tooltip-container">
                            <input type='checkbox' id="ambiguous" name="ambiguous" className="sr-only peer" checked={passwordOpts.ambiguous} onChange={handleCheckboxChange}></input>
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Avoid Ambiguous Characters <FontAwesomeIcon icon={faCircleInfo} /></span>
                            <span className="tooltip-text">Avoid characters like &apos;0&apos;, &apos;O&apos;, &apos;I&apos;, and &apos;l&apos; to reduce ambiguity.</span>
                        </label>
                    </>
                )}

                {mode === 'passphrase' && (
                    <div className="space-y-4">
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 -mt-2 mb-2">
                            Memorable phrases like <span className="font-mono text-emerald-700 dark:text-emerald-400">Happy-Tiger-Cloud-42</span>. Easy to type, hard to crack.
                        </p>
                        <div>
                            <label className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">
                                Number of Words: <span className="text-emerald-700 dark:text-emerald-400 font-mono">{passphraseOpts.wordCount}</span>
                            </label>
                            <div className="flex items-center">
                                <input
                                    type="number"
                                    min="2"
                                    max="10"
                                    value={passphraseOpts.wordCount}
                                    onChange={(e) => setPassphraseOpts({ ...passphraseOpts, wordCount: Math.min(10, Math.max(2, parseInt(e.target.value) || 2)) })}
                                    className="w-1/4 text-neutral-900 dark:text-white bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded mr-2 px-2 py-1"
                                />
                                <input
                                    type="range"
                                    min="2"
                                    max="10"
                                    value={passphraseOpts.wordCount}
                                    onChange={(e) => setPassphraseOpts({ ...passphraseOpts, wordCount: +e.target.value })}
                                    className="h-1 w-full cursor-pointer appearance-none rounded bg-neutral-200 dark:bg-neutral-700 accent-emerald-600"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">Separator</label>
                            <div className="seg flex-wrap">
                                {[
                                    { value: '-', label: '-' },
                                    { value: '_', label: '_' },
                                    { value: '.', label: '.' },
                                    { value: ' ', label: 'space' },
                                    { value: '', label: 'none' }
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setPassphraseOpts({ ...passphraseOpts, separator: opt.value })}
                                        aria-pressed={passphraseOpts.separator === opt.value}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' className="sr-only peer" checked={passphraseOpts.capitalize} onChange={(e) => setPassphraseOpts({ ...passphraseOpts, capitalize: e.target.checked })} />
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Capitalize words</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' className="sr-only peer" checked={passphraseOpts.appendNumber} onChange={(e) => setPassphraseOpts({ ...passphraseOpts, appendNumber: e.target.checked })} />
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Append number</span>
                        </label>
                    </div>
                )}

                {mode === 'easy' && (
                    <div className="space-y-4">
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 -mt-2 mb-2">
                            Short, memorable passwords like <span className="font-mono text-emerald-700 dark:text-emerald-400">happymonkey42</span>. Perfect for kids and beginners.
                        </p>
                        <div>
                            <label className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">
                                Number of Words: <span className="text-emerald-700 dark:text-emerald-400 font-mono">{easyOpts.wordCount}</span>
                            </label>
                            <input
                                type="range"
                                min="1"
                                max="4"
                                value={easyOpts.wordCount}
                                onChange={(e) => setEasyOpts({ ...easyOpts, wordCount: +e.target.value })}
                                className="h-1 w-full cursor-pointer appearance-none rounded bg-neutral-200 dark:bg-neutral-700 accent-emerald-600"
                            />
                        </div>
                        <div>
                            <label className="w-full block text-neutral-700 dark:text-neutral-200 mb-2">
                                Trailing Digits: <span className="text-emerald-700 dark:text-emerald-400 font-mono">{easyOpts.digitCount}</span>
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="6"
                                value={easyOpts.digitCount}
                                onChange={(e) => setEasyOpts({ ...easyOpts, digitCount: +e.target.value })}
                                className="h-1 w-full cursor-pointer appearance-none rounded bg-neutral-200 dark:bg-neutral-700 accent-emerald-600"
                            />
                        </div>
                        <label className="relative flex items-center cursor-pointer py-1.5">
                            <input type='checkbox' className="sr-only peer" checked={easyOpts.capitalize} onChange={(e) => setEasyOpts({ ...easyOpts, capitalize: e.target.checked })} />
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Capitalize words</span>
                        </label>
                        <label className="relative flex items-center cursor-pointer py-1.5 tooltip-container">
                            <input type='checkbox' className="sr-only peer" checked={easyOpts.leetspeak} onChange={(e) => setEasyOpts({ ...easyOpts, leetspeak: e.target.checked })} />
                            <div className="switch"></div>
                            <span className="ml-3 text-sm text-neutral-700 dark:text-neutral-300">Leetspeak <FontAwesomeIcon icon={faCircleInfo} /></span>
                            <span className="tooltip-text">Swap letters for numbers and symbols (a→@, e→3, i→1, o→0, s→$, t→7, l→1).</span>
                        </label>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleGeneratePasswordClick}
                    className="btn-primary w-full mt-6 py-3"
                >
                    {isBatchMode
                        ? `Generate ${isCustomBatch ? customBatchCount : batchCount} ${mode === 'passphrase' ? 'Passphrases' : 'Passwords'}`
                        : `Generate ${mode === 'passphrase' ? 'Passphrase' : 'Password'}`}
                </button>
            </form>
            
            {isBatchMode && batchPasswords.length > 0 && (
                <div className="panel w-full max-w-xl p-5 sm:p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200">Generated {batchPasswords.length} Passwords</h3>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={handleCopyAllPasswords}
                                className="btn-secondary"
                            >
                                Copy All
                            </button>
                            <button
                                type="button"
                                onClick={handleDownloadPasswords}
                                className="btn-secondary"
                            >
                                Download
                            </button>
                        </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto bg-neutral-50 dark:bg-neutral-950 rounded-md p-2 border border-neutral-200 dark:border-neutral-800">
                        {batchPasswords.map((password, index) => (
                            <div key={index} className="flex justify-between items-center py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-2 rounded">
                                <span className="text-neutral-800 dark:text-neutral-100 font-mono text-sm break-all mr-2">{password}</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText(password);
                                        setToastMessage({ message: 'Password copied!', type: 'success' });
                                    }}
                                    className="text-xs px-3 py-1 text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
                                >
                                    Copy
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
