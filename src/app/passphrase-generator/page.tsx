import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '../footer'
import PassphraseGenerator from './PassphraseGenerator'

const TITLE = 'Passphrase Generator: Strong, Memorable Password Phrases'
const DESCRIPTION =
  "Free passphrase generator: strong, memorable password phrases from EFF's 7,776-word list, with optional numbers and symbols. Runs only in your browser."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/passphrase-generator' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://thepasswordgenerator.com/passphrase-generator',
    type: 'website',
    siteName: 'The Password Generator',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
}

const STRENGTH_ROWS = [
  { words: 3, bits: '38.8', time: 'about 2 seconds' },
  { words: 4, bits: '51.7', time: 'about 5 hours' },
  { words: 5, bits: '64.6', time: 'about 4.5 years' },
  { words: 6, bits: '77.5', time: 'about 35,000 years' },
  { words: 7, bits: '90.5', time: 'about 270 million years' },
  { words: 8, bits: '103.4', time: 'about 2 trillion years' },
]

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Is it safe to make a passphrase on a website?',
    a: 'On this page, yes. The passphrase is built by JavaScript in your own browser from a word list that is part of the page. Nothing you generate is sent to a server or saved, and once the page has loaded it keeps working with your network turned off. You can check this in your browser\'s developer tools by watching the Network tab while you generate.',
  },
  {
    q: 'Which word list does this passphrase generator use?',
    a: 'The EFF Large Wordlist from the Electronic Frontier Foundation. It has 7,776 words (6 to the 5th power), picked to be easy to spell and recognize, with offensive and hard-to-spell words removed. It is used here under the Creative Commons Attribution 3.0 US license.',
  },
  {
    q: 'What is Diceware?',
    a: 'Diceware is the original way to make a random passphrase: roll five dice, read the five digits, and look up the matching word in a 7,776-word list, once for each word. This page does the same thing with your browser\'s secure random number generator in place of dice. If you would rather not trust any software, you can roll real dice against the EFF list and get the same strength.',
  },
  {
    q: 'How many words should my passphrase have?',
    a: 'Five words (about 65 bits) is a good default for accounts you type in yourself. Use six or more for anything that can be attacked offline, such as a password manager master password, a computer login, disk encryption or a Wi-Fi key. Four words is enough only where logins are rate-limited and two-factor authentication is on.',
  },
  {
    q: 'How long is a 5-word passphrase?',
    a: 'EFF words average about 7 letters, so five words with separators come to roughly 39 characters. A few sites still cap passwords at 16 or 20 characters. For those, use a random password from the main generator instead.',
  },
  {
    q: 'Can I use spaces between the words?',
    a: 'Most modern sites accept spaces, and a space is the easiest separator to type. Some older systems reject them, so a hyphen or period is the safer choice when you are not sure. The separator does not change the strength figure, because an attacker can simply try each common one.',
  },
  {
    q: 'Is "correct horse battery staple" still a good passphrase?',
    a: 'The method behind it is still good: four or more words picked at random. That exact phrase is in every password-cracking list, along with other famous examples, so never use a passphrase you have seen printed anywhere, this page\'s examples included.',
  },
  {
    q: 'Can I change a word I do not like?',
    a: 'Generating a new passphrase a few times and keeping the one you like costs very little: picking your favorite out of ten removes at most about 3 bits. Swapping in a word of your own choice is riskier, because people tend to pick predictable words. Regenerate instead of editing.',
  },
]

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
}

const appJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Passphrase Generator',
  url: 'https://thepasswordgenerator.com/passphrase-generator',
  applicationCategory: 'SecurityApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: DESCRIPTION,
}

export default function PassphrasePage() {
  return (
    <main className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-6 text-center">
        <h1 className="page-title">Passphrase generator</h1>
        <p className="mt-3 text-base sm:text-lg text-neutral-600 dark:text-neutral-400">
          Random multi-word passphrases from the EFF word list, made on your device. Easy to remember
          and type, and as strong as you need them to be.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <PassphraseGenerator />
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <article className="doc">
          <h2>How this passphrase generator works</h2>
          <p>
            A passphrase is a password made of several whole words, like{' '}
            <code>Tavern-Skillet-Unwound-Gauze-Dispatch</code>. Its strength comes from how many words
            it has and how big the list is that each word was drawn from. This generator draws every
            word from the <strong>EFF Large Wordlist</strong>, a list of 7,776 common English words that
            the Electronic Frontier Foundation put together for exactly this purpose. The words are easy
            to spell and recognize, and offensive or confusing words were removed.
          </p>
          <p>
            Each word is picked with your browser&apos;s cryptographic random number generator
            (<code>crypto.getRandomValues</code>), with a correction step so every one of the 7,776 words
            is equally likely. That gives each word about <strong>12.9 bits</strong> of randomness, and
            the bits add up word by word. The strength shown under the passphrase measures how it was
            made, so it holds even if an attacker knows you used this page and which settings you picked.
          </p>
          <p>
            Everything happens in your browser. The word list ships with the page, no passphrase is sent
            to a server or stored, and the tool keeps working if you disconnect from the internet after
            the page loads.
          </p>

          <h2>How strong is a passphrase?</h2>
          <p>
            The table shows the average time to guess a passphrase at 100 billion guesses a second. That
            is roughly what a large GPU cracking rig manages against a password database stored with a
            fast, unsalted hash, which is close to the worst case.
          </p>
          <div className="overflow-x-auto my-4">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-300 dark:border-neutral-700 text-left text-neutral-900 dark:text-white">
                  <th className="py-2 pr-4 font-semibold">Words</th>
                  <th className="py-2 pr-4 font-semibold">Entropy</th>
                  <th className="py-2 font-semibold">Average time to guess</th>
                </tr>
              </thead>
              <tbody>
                {STRENGTH_ROWS.map((row) => (
                  <tr key={row.words} className="border-b border-neutral-200 dark:border-neutral-800">
                    <td className="py-2 pr-4">{row.words}</td>
                    <td className="py-2 pr-4">{row.bits} bits</td>
                    <td className="py-2">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Real attacks are usually much slower. Sites that store passwords with a slow hash such as
            bcrypt or Argon2 cut the guessing rate by a factor of a million or more, and login pages that
            limit attempts allow only a handful of guesses an hour. The table is a floor for planning,
            so the advice below is based on it.
          </p>

          <h2>How many words should a passphrase have?</h2>
          <ul>
            <li>
              <strong>4 words (about 52 bits):</strong> fine for logins that limit failed attempts and
              have two-factor authentication on, such as a streaming account you type on a TV remote.
            </li>
            <li>
              <strong>5 words (about 65 bits):</strong> a good default for any account you type in
              yourself. This is what the generator starts with.
            </li>
            <li>
              <strong>6 words or more (about 78 bits and up):</strong> for anything that can be attacked
              offline, where nothing slows the guessing down: a password manager master password, your
              computer login, full-disk encryption, an encrypted backup, or a Wi-Fi key.
            </li>
            <li>
              <strong>7 words or more:</strong> for secrets that need to hold up for decades, such as
              long-term archives.
            </li>
          </ul>

          <h2>Complex passphrases: do numbers and symbols help?</h2>
          <p>
            A little. Turning on <strong>Add a number</strong> puts a random digit on the end of a random
            word, which adds about 3.3 bits plus a bit or two for where it lands. <strong>Add a
            symbol</strong> does the same with one of eight symbols, for about 3 bits plus placement.
            <strong> Random</strong> capitals make each word either lowercase or all caps at random, which
            adds 1 bit per word. One more word adds 12.9 bits, more than all three together.
          </p>
          <p>
            So use the number and symbol options when a site&apos;s rules demand them, and add a word when
            you want more strength. A longer plain passphrase is also easier to type than a shorter one
            full of symbols, especially on a phone.
          </p>

          <h2>Why random words beat a phrase you make up</h2>
          <p>
            Phrases people choose for themselves are far weaker than their length suggests. Cracking
            tools ship with huge lists of song lyrics, movie lines, quotes, scripture, sports chants and
            famous examples such as &ldquo;correct horse battery staple&rdquo;, and they try those before
            anything else. A memorable sentence about your own life is open to anyone who knows you or
            reads your social media.
          </p>
          <p>
            Words drawn at random from a fixed list have none of those patterns. The odd combinations are
            the point, and they also tend to stick in memory because they are strange. It is fine to
            generate a few times and keep the one you like. Avoid swapping in words of your own.
          </p>

          <h2>Tips for remembering a new passphrase</h2>
          <ul>
            <li>Turn the words into a picture or a short silly story, in order.</li>
            <li>Type it several times the day you make it, then again the next morning.</li>
            <li>Keep the same separator and capital style for every passphrase you memorize, so you only have to remember the words.</li>
            <li>For a password manager master password, keep a paper copy somewhere safe at home until it sticks.</li>
            <li>Use a different passphrase for every account, and turn on two-factor authentication where you can.</li>
          </ul>

          <h2>Passphrase or random password?</h2>
          <p>
            Use a passphrase for the few secrets you have to remember or type by hand: your password
            manager, your computer, your phone backup, a Wi-Fi network you share with guests. For
            everything your password manager fills in for you, a{' '}
            <Link href="/">random password</Link> gives the same strength in fewer characters. Our article
            on <Link href="/blog/password-vs-passphrase">passwords vs passphrases</Link> goes into the
            trade-offs in more detail.
          </p>
        </article>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 border-t border-neutral-200 dark:border-neutral-800">
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4">
          Passphrase generator FAQ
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
        <p className="mt-8 text-xs text-neutral-500 dark:text-neutral-400">
          Word list: the{' '}
          <a href="https://www.eff.org/dice" className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
            EFF Large Wordlist
          </a>{' '}
          by the Electronic Frontier Foundation, used under{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/us/" className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
            CC BY 3.0 US
          </a>
          . Words are shown without the original dice numbers. EFF does not endorse this site.
        </p>
      </section>

      <Footer />
    </main>
  )
}
