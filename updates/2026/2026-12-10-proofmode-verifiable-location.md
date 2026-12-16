---
title: Adding Open, Verifiable Location to Proofmode for Android

layout: post

date: 10, December 2026

author: Seth Docherty

sub_heading: ""

tags:
  - Easier

  - Proofmode

  - Location Protocol

  - Proofs

  - Filecoin
---

# Adding Open, Verifiable Location to Proofmode for Android

During Hurricane Helene, [a viral image of a young girl stranded in floodwaters holding a drenched puppy](https://www.forbes.com/sites/rashishrivastava/2024/10/08/the-prompt-social-media-is-being-flooded-with-ai-generated-images-of-hurricane-helene/){target="_blank" rel="noopener"} racked up more than a million views on X before anyone confirmed it was AI-generated. In March 2026, the Netherlands' largest news agency, ANP, had to [delete more than 1,000 conflict images from its archives](https://www.unsw.edu.au/news/2026/03/ask-an-expert--navigating-visual-misinformation-during-war){target="_blank" rel="noopener"} over concerns they had been generated or manipulated with AI. For journalists, humanitarian responders, or anyone trying to document what happened in front of them, the problem is simple. [When anything can be faked](https://gfmd.info/c2pa-provenance-standard-witness/){target="_blank" rel="noopener"}, we can no longer rely on our eyes or on basic metadata to prove that a photo or video is real.

That's the problem [Proofmode](https://proofmode.org/){target="_blank" rel="noopener"} was built to solve. The open-source app from the [Guardian Project](https://guardianproject.info/){target="_blank" rel="noopener"} captures photos and videos together with signed evidence of when, how, and on what device they were taken, so anyone can check they haven't been altered. Proofmode already records where a photo was taken, too. What was missing was a way to share that location as an open, signed record that any app or verifier can check on its own, without trusting the photographer, the app, or a platform in between.

Over the past year, with backing from the [Filecoin Foundation for the Decentralized Web](https://ffdweb.org/){target="_blank" rel="noopener"}, I collaborated with the Guardian Project to add that missing layer of assurance by building native [Location Protocol](https://spec.decentralizedgeo.org/introduction/overview/){target="_blank" rel="noopener"} support into Proofmode for Android. Last year's [working prototype](https://easierdata.org/updates/2025/2025-11-17-preserving-proof-proofmode-integration){target="_blank" rel="noopener"} was the proof of concept, with the [Astral SDK](https://docs.astral.global/sdk/overview){target="_blank" rel="noopener"} talking to Proofmode through a Node.js bridge. Once it held up in real-world testing, the question changed from "can this work?" to "can this work natively and offline, for people who will never think about blockchains?"

This is the first in a series of posts. Here I'll go under the hood to cover the libraries, the trade-offs, and the parts that fought back. In Part 2, I'll switch to the app itself and walk through setting it up and using it day to day.

## Building a Cross-Platform Core Library

Once the prototype worked, the biggest gap was that there was no standalone library for the Location Protocol specification. Existing tools like the TypeScript-based Astral SDK weren't built for native mobile apps or Proofmode's offline-first design. Instead of maintaining separate implementations for every platform, I wanted one shared library that could run on mobile apps, backend CLI tools, and web verifiers. I chose Dart for three reasons:

1. **Protocol primitives:** Pure Dart packages already cover ABI encoding, EIP-712 signing, and geospatial validation without pulling in heavy native dependencies.
2. **Cross-platform compilation:** One codebase compiles to standalone binaries for backend tools and to JavaScript or WebAssembly for web apps.
3. **UI-free mobile portability:** Keeping the library free of Flutter UI dependencies lets Flutter apps import it directly, while native Android apps like Proofmode can run it in a headless Flutter engine with no UI.

Those three reasons shaped [location_protocol](https://pub.dev/packages/location_protocol){target="_blank" rel="noopener"}, a pure Dart reference implementation that handles validation, encoding, and signing for the Location Protocol. My goal was a drop-in library developers could attach to existing data models without hand-rolling Ethereum ABI encoding or rewriting their schemas. The package automatically prepends the four required [base model](https://spec.decentralizedgeo.org/specification/data-model/){target="_blank" rel="noopener"} Location Protocol fields to your schema, then validates the payload and checks spatial coordinates against standard geometry rules before signing so malformed records get caught early.

From there, the package supports both gasless, offline [EIP-712](https://medium.com/@andrey_obruchkov/eip-712-explained-secure-off-chain-signatures-for-real-world-ethereum-apps-d2823c45227d){target="_blank" rel="noopener"} attestations and direct on-chain [Ethereum Attestation Service](https://attest.org/){target="_blank" rel="noopener"} (EAS) interactions across [21 pre-configured networks](https://github.com/DecentralizedGeo/location-protocol-dart/blob/main/lib/src/config/chain_config.dart){target="_blank" rel="noopener"}. Because it's signer-agnostic and free of UI logic, the same library also powers two server-side projects. [geo-notary](https://github.com/DecentralizedGeo/geo-notary){target="_blank" rel="noopener"} is a notary for verifiable location data on decentralized systems, and [geo-index](https://github.com/DecentralizedGeo/geo-index){target="_blank" rel="noopener"} is a public geospatial index of EAS location attestations, served as a REST API and OGC API Features. Want to try it? The [first attestation tutorial](https://github.com/DecentralizedGeo/location-protocol-dart/blob/main/doc/guides/tutorial-first-attestation.md){target="_blank" rel="noopener"} walks you through building and submitting your first location attestation.

## Wiring the Protocol into Proofmode for Android

The Dart package was the easy part. Getting it into Proofmode, an offline-first app people already rely on, meant wiring together three languages (Kotlin, Dart, and Rust), background sync queues, and wallet state machines without breaking existing capture flows or adding a single extra tap for the user.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_1_android_architecture.svg" title="Click to expand"><img src="/posts/2026-12-10/diagram_1_android_architecture.svg" alt="Proofmode for Android multi-runtime architecture. Kotlin owns the presentation and data layers, a headless FlutterEngine runs the Dart location_protocol domain layer over a MethodChannel bridge, and a Rust android-cid-lib library computes CIDs offline over UniFFI bindings." /></a>
<figcaption><p>Proofmode for Android's multi-runtime architecture: Kotlin, Dart, and Rust working together on-device. <em>(Click diagram to expand.)</em></p></figcaption>
</figure>

Four problems stood in the way, and I had to solve each one without giving up Proofmode's local-first, privacy-first design:

1. **Bridging Native Kotlin and Dart:** Proofmode for Android is a Kotlin app, and location_protocol is a Dart package, so the first job was getting the two to work together. I structured the integration around a *Presentation-Domain-Data* layering pattern. Proofmode's existing Kotlin codebase continues to own the Presentation and Data layers. It captures media and sensor readings, stores proofsets locally, and handles signing requests, so the Dart layer never touches private keys. To run the Dart package as a pure *Domain layer* alongside it, I embedded a headless [FlutterEngine](https://api.flutter.dev/javadoc/io/flutter/embedding/engine/FlutterEngine.html){target="_blank" rel="noopener"} that executes Dart as a [UI-free background service](https://vibe-studio.ai/insights/headless-flutter-apps-for-background-services){target="_blank" rel="noopener"}, connected to Kotlin over a MethodChannel bridge. Isolated from any interface or storage concerns, the Dart layer takes the raw capture data passed across the bridge, runs schema and spatial validation, and handles the business logic of assembling and encoding the final location attestation record.

2. **Solving Web3 Identity with Embedded Wallets:** Identity is the biggest onboarding hurdle in Web3. [Seed phrases, wallet setup, and unfamiliar crypto concepts](https://rohitnishad.com/decentralized-but-usable){target="_blank" rel="noopener"} routinely turn non-technical users away before their first interaction with a blockchain. Your Web3 identity is represented by your *wallet address*, a portable way to prove who you are without a middleman, and a digital signature confirms that data hasn't been altered after you authorized it. To make those signatures, users need a [Web3 wallet](https://easierdata.org/notebooks/integrating_the_location_protocol_framework#Web3-Wallets){target="_blank" rel="noopener"}. Asking everyday Proofmode users to generate a private key, back up a 12-word recovery phrase, and import it into a wallet app is a non-starter. To avoid that, I leaned on [Privy](https://www.privy.io/){target="_blank" rel="noopener"}, an authentication and wallet service, and used its Kotlin SDK to build sign-up and wallet creation directly into Proofmode's interface. Users get non-custodial *embedded wallets* without ever leaving the app. Under the hood, an embedded wallet is a standard Ethereum Externally Owned Account (EOA), which is a cryptographic key pair and wallet address created automatically when a user signs in with an email address or phone number. Privy manages key generation, recovery, and signing behind the scenes without ever taking custody of the user's keys, giving Proofmode users a persistent signing identity with none of the usual crypto setup.

3. **Abstracting Away Gas Fees:** Once a user has a Web3 identity, the next obstacle is submitting on-chain attestations. Writing data to a blockchain is an append-only operation that requires the network to reach consensus and lock in the record as an immutable receipt, and [interacting with the Ethereum blockchain](https://easierdata.org/notebooks/integrating_the_location_protocol_framework#Interacting-with-the-Ethereum-Blockchain){target="_blank" rel="noopener"} requires paying a "gas fee" in the network's native currency. Buying cryptocurrency just to log a verified photo is a dead end for most people, so the app had to cover the fees itself. That turned out to be a much bigger design problem than I expected, and I only realized it once I was deep into building on Privy. Privy offers gas sponsorship on some platforms, but on mobile platforms, like Android, it needs a relay server to do it. That was a no-go since that went against the local-first, privacy-first design.  Instead, I turned to [ZeroDev](https://www.zerodev.app/){target="_blank" rel="noopener"}, an account abstraction and smart account platform whose paymaster covers gas fees behind the scenes.

4. **Keeping the Signer Identity Clean (ERC-4337 & EIP-7702):** Wiring Privy and ZeroDev together immediately created a provenance problem. On Ethereum, the account that submits and pays gas for a transaction is normally the account recorded on-chain as the sender. In my early tests, attestations kept showing up on-chain under a different address than the user's own Privy wallet, sometimes a sponsor's wallet and sometimes a brand-new contract address. It wasn't obvious why, and chasing that mismatch is how I discovered account abstraction and smart contract wallets really were in the first place. It also broke the chain of provenance, since a user's off-chain signatures and on-chain attestations would not map cleanly back to the same wallet address.

   **The fix** combines two Ethereum standards. [ERC-4337](https://docs.erc4337.io/index.html){target="_blank" rel="noopener"} separates gas payment from transaction signing so a third-party paymaster can cover fees, though on its own it traditionally required deploying a separate smart contract wallet at a brand-new address. [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702){target="_blank" rel="noopener"} closes that gap by letting an existing EOA delegate execution to a smart contract while keeping the user's original wallet address intact. In practice, ZeroDev wraps the attestation in a sponsored UserOperation and pays the gas, while Privy signs the one-time EIP-7702 authorization and each UserOperation (see the diagram below). As a result, the user's original Privy wallet address lands on-chain as the attester.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_2_privy_zerodev_signing_flow.svg" title="Click to expand"><img src="/posts/2026-12-10/diagram_2_privy_zerodev_signing_flow.svg" alt="Sequence diagram of a sponsored on-chain attestation. The Proofmode client checks EIP-7702 delegation, Privy signs the one-time authorization and each UserOperation, ZeroDev's paymaster and bundler submit a Type 4 transaction, and EAS records the attestation with the user's own wallet as attester." /></a>
<figcaption><p>Sponsored on-chain attestation: Privy handles identity and signing while ZeroDev covers gas, so the user's own wallet address is recorded as the attester. <em>(Click diagram to expand.)</em></p></figcaption>
</figure>

## Turning Proofsets into Location Stamps with Local CIDs

With identity and gas sorted, I could finally get to the part I cared about most, which was location. For the user, the setup stays minimal. They turn on location sharing so coordinates are recorded in the proofset and embedded in the photo's C2PA manifest ([C2PA](https://c2pa.org/){target="_blank" rel="noopener"} is an open standard for signed media provenance; the [Content Authenticity getting-started guide](https://opensource.contentauthenticity.org/docs/getting-started/){target="_blank" rel="noopener"} shows it in practice), then sign in with an email address or phone number to register the embedded wallet.

At the center of the protocol is the *Location Protocol payload*, which consists of spatial data plus optional metadata. Once signed, that payload becomes a *Location Claim* (or Location Attestation) asserting that an event occurred at a specific place and time, signed by a specific wallet address. A *Location Stamp* is the supporting evidence that backs up that claim so others can evaluate it.

When you capture media in Proofmode, the app runs a set of background processes that collect *proof artifacts* describing the device's state at the moment of capture. These include GPS coordinates, network context, device make and model, camera sensor data, PGP signatures, Play Integrity attestations, and notary records like OpenTimestamps and Nostr. Bundled together, these artifacts form a *proofset*, which serves as Proofmode's Location Stamp.

That left one more blocker. I needed a way to reference a proofset inside a Location Protocol payload. Embedding binary media files directly on-chain isn't practical, so referencing the proofset by its *Content Identifier (CID)* is the durable, lightweight approach. A CID is a self-describing identifier built from a cryptographic hash of the content, so it acts as a fingerprint; changing even a single pixel of a photo produces a completely different CID.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_3_claim_vs_stamp_anatomy.svg" title="Click to expand"><img src="/posts/2026-12-10/diagram_3_claim_vs_stamp_anatomy.svg" alt="Anatomy of a Location Claim versus a Location Stamp. The lightweight claim holds the four base Location Protocol fields, the attestation envelope, and a proofset CID pointer; the evidence stamp holds the captured media with its C2PA manifest, device and notary proof artifacts, and the local CID manifest." /></a>
<figcaption><p>A lightweight Location Claim points to the heavier Location Stamp (the proofset) through its top-level CID. <em>(Click diagram to expand.)</em></p></figcaption>
</figure>

Previously, Proofmode had to upload each proof artifact to Filebase just to get a CID, and that CID was never saved alongside the local proofset. Now Proofmode generates a local CID manifest upfront, with no external service involved. It saves a local JSON manifest containing the CID of the captured media, each individual proof artifact, and a top-level CID representing the entire proofset. If a user later uploads the bundle to IPFS, they can share a specific artifact's CID or hand over the top-level proofset CID so anyone can retrieve and check the whole package. Because that CID is bound inside the on-chain Location Claim, a verifier can check who attested to the coordinates and timestamp before downloading any media.

To generate these CIDs locally and offline, I built a dedicated Rust module ([android-cid-lib](https://gitlab.com/guardianproject/proofmode/proofmode-android/-/blob/main/android-cid-lib/README.md?ref_type=heads){target="_blank" rel="noopener"}) on top of rust-unixfs. It handles chunking the media files and hashing the UnixFS directory structure directly on the device, compiles into a native shared library, and connects to Kotlin through auto-generated [UniFFI](https://mozilla.github.io/uniffi-rs/latest/){target="_blank" rel="noopener"} bindings. And because the hashing lives in its own Rust library, it's easy to reuse later in Proofmode for iOS and any other tool that needs offline IPFS CIDs.

## Where the Engineering Effort Actually Went

None of the engineering complexity above comes from the Location Protocol specification itself. The protocol is simple and lightweight. Almost all of the heavy lifting came from scaffolding decentralized app infrastructure on mobile so that everyday users never have to think about it.

Without the technical jargon, here is everything that had to be built to make this work inside Proofmode:

1. A translator that lets Proofmode's native Android app talk directly to the Location Protocol software library on the phone.
2. A simple email or phone login that quietly creates a secure digital signing identity without forcing users to manage passwords or recovery phrases.
3. A behind-the-scenes sponsorship system that covers blockchain network fees so users never have to buy or hold cryptocurrency.
4. An identity-preserving signing flow that ensures every public record stays tied to the wallet of the person who captured the photo, not the service paying the fee.
5. An offline fingerprinting tool that generates a tamper-evident digital fingerprint for every photo and its supporting evidence directly on the device.
6. A packaging pipeline that bundles those coordinates, fingerprints, and device signals into a single, portable record anyone can check.

Most of the engineering time went into stitching those six pieces together inside a production Android codebase. Unlike a greenfield prototype where everything runs online in one place, Proofmode has to work reliably when a phone is in airplane mode, recover cleanly when network requests drop mid-sync, and keep native Kotlin, a headless Dart engine, and a compiled Rust library working together across Android builds and device lifecycles. Every background queue, wallet delegation check, and retry path had to be engineered so that all of that machinery stays invisible when someone opens the camera and takes a photo.

Wallet integration and gas sponsorship, together, had the steepest learning curve of the whole project. Before writing any app code, I had to get fluent in a stack of dense Web3 concepts, including smart contracts versus smart accounts, ERC-4337 versus EIP-7702, and how two separate services, Privy and ZeroDev, each expected to be set up. Then came wiring them together across the signing boundaries. For a while the builds stayed green while the feature kept failing at runtime, with sponsored transactions that never confirmed and attestations whose attester address didn't match the address that signed them. Documentation made it harder. Across the Web3 ecosystem, docs often leave the implications of a choice unclear or the guidance incomplete, so you find out what you missed as it's built. Getting it stable took far more rounds of trial and error than I'd like to admit. The biggest lesson was that gas sponsorship isn't a feature flag you switch on. It changes who the network sees as the signer, so you have to decide up front which part of the signing stack owns which bytes.

## From Capture to Verification

For the person holding the phone, none of that is visible. It comes down to three steps:

1. **Capture & Attest:** With location sharing turned on and your account signed in, you take a photo in Proofmode just like you normally would. In the background, Proofmode gathers the device's proof artifacts into a proofset, calculates the local CID manifest, and signs a Location Protocol attestation tying your coordinates, timestamp, and proofset CID to your wallet address.
2. **Inspect on EAS:** When synced on-chain, that signed attestation is published to the Ethereum Attestation Service (EAS), where anyone can view the permanent public record. It confirms which wallet address signed it, when it was anchored, where it was captured, and the exact CID of the underlying proofset.
3. **Verify on ProofCheck:** Anyone reviewing the media can pass that bare CID (or drop the proofset or captured media file with its embedded C2PA data) into [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} to verify that the photo hasn't been altered and that the device signatures check out. Comparing that CID with the one recorded in the EAS attestation from step 2 shows that the proofset is the evidence the Location Claim points to.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_4_capture_to_verification.svg" title="Click to expand"><img src="/posts/2026-12-10/diagram_4_capture_to_verification.svg" alt="End-to-end flow in three stages. Capture and attest on-device and offline; sync the claim to EAS and pin the proofset to IPFS and Filecoin; then verify independently by querying EAS or geo-index and checking the CID at check.proofmode.org." /></a>
<figcaption><p>From capture to verification: on-device attestation, public anchoring on EAS and IPFS/Filecoin, and independent third-party verification. <em>(Click diagram to expand.)</em></p></figcaption>
</figure>

## Why Open, Verifiable Location Matters in Practice

So what does this actually change? Picture an editor [vetting breaking disaster footage](https://www.indexoncensorship.org/2026/10/nepal-ai-journalism-verification/){target="_blank" rel="noopener"} on deadline. They can inspect the signed Location Claim and verify the proofset CID at [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} before publishing, giving them independently checkable evidence, backed by [C2PA Content Credentials](https://proofmode.org/blog/proofmode-android-conformant){target="_blank" rel="noopener"} and device signatures, that the images were captured by a real device at that location rather than generated by a model. A local community or citizen science group can pool signed observations of a recurring neighborhood flood onto a shared GIS map, combining Proofmode captures with reports from other Location Protocol apps without relying on a central platform to host the records. It applies to everyday situations too, like confirming a field crew finished work on site. Instead of leaving questions around when a camera-roll photo was taken or whether it was altered, both sides get a tamper-evident spatial record tied to a specific place, time, and wallet address.

That works because decentralized storage, the Location Protocol's open spatial format, and Proofmode's existing proof artifacts fit together. Storing a proofset on IPFS and Filecoin by its CID keeps the files tamper-evident and available without a central server. Anchoring that CID in a standard Location Protocol payload makes the capture a portable spatial record that any app can read, and lets anyone cross-check the coordinates against the device evidence in the bundle. And because the protocol separates lightweight Location Claims from the heavier Location Stamps that back them, tools like [geo-index](https://github.com/DecentralizedGeo/geo-index){target="_blank" rel="noopener"} and standard GIS software can query and index claims by area, time, and wallet address across apps without downloading media bundles up front. When all of that plumbing stays out of the way, verifiable location stops feeling like a niche Web3 feature and starts acting like practical evidence that anyone can audit.

At one point during development, I got the bright idea to dogfood my own work while moving out of my apartment. I photographed the condition of each room with Proofmode, anchoring the location details on the blockchain along with a reference to the photos stored on IPFS. Thankfully, no questions ever came up about the condition of the place, but if they had, I'd have had trustworthy, verifiable evidence to back me up.

In Part 2, I'll switch from architecture to hands-on use. I'll cover setting up your wallet and settings in Proofmode, letting auto-sync handle attestations for you, and using the manual attestation and upload tools when you want more control.
