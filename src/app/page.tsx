"use client"

import CreateForm from "./CreateForm"
import Footer from "./footer"
import Script from "next/script"
import Link from "next/link"

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is this password generator really free?",
    a: "Yes. The Password Generator is 100% free with no signup, no paywall, and no limits. We support the site through unobtrusive ads and donations.",
  },
  {
    q: "Do my passwords ever leave my browser?",
    a: "No. All password and passphrase generation happens locally in your browser using JavaScript. Nothing is sent to a server. Even if you closed your network connection, the tool would still work.",
  },
  {
    q: "How secure are the passwords?",
    a: "Random-mode passwords use the browser's cryptographic random source where available. With all character sets enabled and 20+ characters, the resulting passwords have well over 120 bits of entropy — far beyond what's feasible to brute-force.",
  },
  {
    q: "What is the difference between Random, Passphrase, and Easy modes?",
    a: "Random mode produces high-entropy strings like 'J7$kPq2vXb!9' — best for password managers. Passphrase mode produces memorable strings like 'Happy-Tiger-Cloud-Robot-42' — best when you have to type a password. Easy mode produces short, kid-friendly passwords like 'happymonkey42' — best for children and beginners.",
  },
  {
    q: "What is leetspeak and is it secure?",
    a: "Leetspeak swaps common letters for numbers and symbols (a→@, e→3, i→1, o→0, s→$, t→7, l→1). It adds character variety and makes a short memorable password look stronger. Attackers know the substitution rules, so for true security combine leetspeak with longer passphrases or use Random mode.",
  },
  {
    q: "How long should my password be?",
    a: "For most accounts: 16+ random characters or a 4+ word passphrase. For accounts holding sensitive data (email, banking, crypto): 20+ random characters or 5+ word passphrases. Length matters more than complexity.",
  },
  {
    q: "Can I generate multiple passwords at once?",
    a: "Yes. Switch the Generation Mode toggle from Single to Batch and choose 10, 50, 100, or a custom count up to 1,000. You can then copy all to clipboard or download as a .txt file.",
  },
  {
    q: "Does the site work offline?",
    a: "Once loaded, the generator runs entirely in your browser, so you can disconnect your network and keep generating passwords. The page itself will still need to be loaded initially.",
  },
  {
    q: "Do you store, log, or transmit generated passwords?",
    a: "Never. We have no server-side password storage and no logging of generated passwords. Analytics tracks anonymous interaction events (e.g., mode changes) — never the passwords themselves.",
  },
]

const HOWTO_STEPS = [
  { title: "Pick a style", body: "Choose Random for maximum security, Passphrase for memorable strength, or Easy for short, child-friendly passwords." },
  { title: "Tune your options", body: "Adjust length, character sets, word count, separator, leetspeak, and other options to fit your use case." },
  { title: "Generate", body: "Click Generate Password — or switch to Batch mode to create up to 1,000 passwords at once." },
  { title: "Copy & use", body: "Click Copy to put the password on your clipboard, paste it into your password manager, and you're done." },
]

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
}

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to generate a strong password",
  totalTime: "PT30S",
  step: HOWTO_STEPS.map((s, i) => ({
    "@type": "HowToStep",
    position: i + 1,
    name: s.title,
    text: s.body,
  })),
}

export default function Home() {
  return (
    <main className="min-h-screen">
      <Script
        id="faq-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Script
        id="howto-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-6 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
          Strong password generator
        </h1>
        <p className="mt-3 text-base sm:text-lg text-neutral-600 dark:text-neutral-400">
          Random passwords, memorable passphrases, or short easy ones. Everything runs in your browser:
          no account, and nothing you generate is sent anywhere.
        </p>
      </section>

      {/* Tool */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <CreateForm />
      </section>

      {/* What it does */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">
          What it does
        </h2>
        <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-5 text-neutral-700 dark:text-neutral-300">
          <div><dt className="font-semibold text-neutral-900 dark:text-white">Runs in your browser</dt><dd className="mt-1 text-sm">Passwords are made on your device. Nothing is sent to a server.</dd></div>
          <div><dt className="font-semibold text-neutral-900 dark:text-white">Three styles</dt><dd className="mt-1 text-sm">Random characters, word passphrases, or short easy passwords with optional leetspeak.</dd></div>
          <div><dt className="font-semibold text-neutral-900 dark:text-white">Up to 1,000 at once</dt><dd className="mt-1 text-sm">Batch mode makes a list you can copy or download as a text file.</dd></div>
          <div><dt className="font-semibold text-neutral-900 dark:text-white">Up to 256 characters</dt><dd className="mt-1 text-sm">Pick which character sets to use and leave out look-alike characters.</dd></div>
          <div><dt className="font-semibold text-neutral-900 dark:text-white">No account</dt><dd className="mt-1 text-sm">No sign-up and no email. Open the page and use it.</dd></div>
          <div><dt className="font-semibold text-neutral-900 dark:text-white">Memorable phrases</dt><dd className="mt-1 text-sm">Passphrases in the correct-horse-battery-staple style, easier to type on a TV or phone.</dd></div>
        </dl>
      </section>

      {/* How To */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">
          How to generate a strong password
        </h2>
        <ol className="space-y-4">
          {HOWTO_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="font-mono text-sm text-neutral-500 dark:text-neutral-400 pt-0.5 w-5 shrink-0">{i + 1}.</span>
              <div>
                <h3 className="font-semibold text-neutral-900 dark:text-white">{step.title}</h3>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Long-form SEO content */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <article className="max-w-none">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            What makes a password strong in 2026?
          </h2>
          <p className="mt-3 text-neutral-700 dark:text-neutral-300 leading-relaxed">
            A <strong>strong password</strong> in 2026 has three properties: it is <strong>long</strong>, it is <strong>unique to a single account</strong>,
            and it is generated by a process that an attacker cannot predict. The single biggest factor is length. Modern
            password-cracking rigs blow through 8-character passwords in seconds; a 16-character random password takes longer than
            the age of the universe to brute-force at current GPU speeds. That&apos;s why our tool defaults to 32 characters in Random mode.
          </p>

          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mt-8 mb-2">Random passwords vs. passphrases</h3>
          <p className="mt-3 text-neutral-700 dark:text-neutral-300 leading-relaxed">
            A 16-character <strong>random password</strong> like <code className="px-1 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-mono text-sm">J7$kPq2vXb!9wM4n</code> packs roughly 105 bits of entropy.
            A 4-word <strong>passphrase</strong> like <code className="px-1 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-mono text-sm">Happy-Tiger-Cloud-Robot</code> drawn from a 7,776-word list packs about 51 bits — strong enough for almost any account, and dramatically easier to type and remember. Passphrases are the right choice when you need to type a password on a TV, a console, or someone else&apos;s device.
            For a passphrase built from the full 7,776-word EFF list, with a strength readout and advice on how many words to use, try the{' '}
            <Link href="/passphrase-generator" className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2">passphrase generator</Link>.
          </p>

          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mt-8 mb-2">When to use easy mode (and when not to)</h3>
          <p className="mt-3 text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <strong>Easy mode</strong> generates short, memorable passwords — perfect for kids&apos; school accounts,
            family screen-time logins, or any low-stakes service where a person needs to actually type the password from memory.
            They are <strong>not</strong> appropriate for primary email, banking, or password-manager master passwords. Use Random or a long
            Passphrase for those.
          </p>

          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mt-8 mb-2">Why client-side generation matters</h3>
          <p className="mt-3 text-neutral-700 dark:text-neutral-300 leading-relaxed">
            When a password generator runs on a remote server, you have to trust that the operator doesn&apos;t log requests,
            doesn&apos;t get breached, and isn&apos;t served from a hijacked CDN. <strong>Client-side generation</strong> eliminates that entire trust chain — the
            password is produced inside your browser&apos;s JavaScript runtime and is only ever in your computer&apos;s memory until you copy it. We do not run a backend; you can verify this in your browser&apos;s network tab.
          </p>

          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mt-12">Best practices we recommend</h2>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-neutral-700 dark:text-neutral-300">
            <li><strong>Use a password manager.</strong> Generated passwords are only useful if you can store and recall them. 1Password, Bitwarden, KeePass, and the built-in managers in Firefox, Chrome, and Safari are all reasonable choices.</li>
            <li><strong>One password, one account.</strong> Reusing passwords across sites is the single biggest cause of account takeover.</li>
            <li><strong>Turn on 2FA everywhere it&apos;s offered.</strong> A leaked password is harmless if the attacker can&apos;t get the second factor.</li>
            <li><strong>Rotate after breach, not on a calendar.</strong> Forced quarterly rotation makes passwords weaker; rotate when you learn a service has been breached or you have any reason to suspect compromise.</li>
            <li><strong>Avoid personal information.</strong> Pet names, birthdays, kids&apos; names, and home addresses are the first things attackers try.</li>
          </ul>
        </article>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
          {FAQS.map((faq) => (
            <details key={faq.q} className="group py-4">
              <summary className="font-medium text-neutral-900 dark:text-white cursor-pointer list-none flex justify-between items-center gap-4">
                <span>{faq.q}</span>
                <span className="text-neutral-400 text-xl leading-none group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
              </summary>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}
