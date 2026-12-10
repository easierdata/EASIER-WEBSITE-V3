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

Over the past year, with backing from the [Filecoin Foundation for the Decentralized Web](https://ffdweb.org/){target="_blank" rel="noopener"}, I collaborated with the [Guardian Project](https://guardianproject.info/){target="_blank" rel="noopener"} to bring native [Location Protocol](https://spec.decentralizedgeo.org/introduction/overview/){target="_blank" rel="noopener"} support to [Proofmode](https://proofmode.org/){target="_blank" rel="noopener"} for Android. Proofmode is an open-source app for capturing transparent, tamper-evident media straight from a phone. Integrating the Location Protocol extended what those captures can do, turning device-captured coordinates and media proofs into portable, cryptographically signed spatial records that third parties can verify independently. I started with a [working prototype](https://easierdata.org/updates/2025/2025-11-17-preserving-proof-proofmode-integration){target="_blank" rel="noopener"} built on the Astral SDK and a Node.js mobile bridge. Once that held up in real-world testing, the next step was building native Location Protocol support directly into the Android app.

This first post covers the architecture and engineering behind the integration; Part 2 will walk through setting up and using it in the app.

## Building a Cross-Platform Core Library

Moving past the initial prototype made one gap obvious: there was no standalone library for the Location Protocol specification. Existing tools like the TypeScript-based Astral SDK were not built for native mobile apps or Proofmode's offline-first design. Instead of maintaining separate implementations for every platform, I wanted one shared library that could run on mobile apps, backend CLI tools, and web verifiers. I chose Dart for three reasons:

1. **Protocol primitives:** Pure Dart packages already cover ABI encoding, EIP-712 signing, and geospatial validation without pulling in heavy native dependencies.
2. **Cross-platform compilation:** One codebase compiles to standalone binaries for backend tools and to JavaScript or WebAssembly for web apps.
3. **UI-free mobile portability:** Keeping the library free of Flutter UI dependencies lets Flutter apps import it directly, while native Android apps like Proofmode can run it in a headless background process.

I built [location_protocol](https://pub.dev/packages/location_protocol){target="_blank" rel="noopener"}, a pure Dart reference implementation that handles validation, encoding, and signing for the Location Protocol. My goal was a drop-in library developers could attach to existing data models without hand-rolling Ethereum ABI encoding or rewriting their schemas. The package automatically prepends the four required [base model](https://spec.decentralizedgeo.org/specification/data-model/){target="_blank" rel="noopener"} Location Protocol fields to your schema, then validates the payload and checks spatial coordinates against standard geometry rules before signing so malformed records get caught early.

From there, the package supports both gasless, offline [EIP-712](https://medium.com/@andrey_obruchkov/eip-712-explained-secure-off-chain-signatures-for-real-world-ethereum-apps-d2823c45227d){target="_blank" rel="noopener"} attestations and direct on-chain [Ethereum Attestation Service](https://attest.org/){target="_blank" rel="noopener"} (EAS) interactions across [21 pre-configured networks](https://github.com/DecentralizedGeo/location-protocol-dart/blob/main/lib/src/config/chain_config.dart){target="_blank" rel="noopener"}. Because it is signer-agnostic and free of UI logic, the same library also runs as compiled server modules behind [geo-notary](https://github.com/DecentralizedGeo/geo-notary){target="_blank" rel="noopener"} and [geo-index](https://github.com/DecentralizedGeo/geo-index){target="_blank" rel="noopener"}. To learn more about the Dart package and how to construct and submit location attestations, check out the [first attestation tutorial](https://github.com/DecentralizedGeo/location-protocol-dart/blob/main/doc/guides/tutorial-first-attestation.md){target="_blank" rel="noopener"}.

## Wiring the Protocol into Proofmode for Android

Developing the core Dart package was only the first step. Integrating it into an existing, offline-first production app like Proofmode meant wiring together three separate language runtimes (Kotlin, Dart, and Rust), background sync queues, and wallet state machines without breaking existing capture flows or adding a single extra tap for the user.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_1_android_architecture.svg" target="_blank" rel="noopener" title="Open full-size diagram in a new tab"><img src="/posts/2026-12-10/diagram_1_android_architecture.svg" alt="Proofmode for Android multi-runtime architecture. Kotlin owns the presentation and data layers, a headless FlutterEngine runs the Dart location_protocol domain layer over a MethodChannel bridge, and a Rust android-cid-lib library computes CIDs offline over UniFFI bindings." style="width: 100%;" /></a>
<figcaption><p>Proofmode for Android's multi-runtime architecture: Kotlin, Dart, and Rust working together on-device. <em>(Click the diagram to open it full-size in a new tab.)</em></p></figcaption>
</figure>

Preserving Proofmode's local-first, privacy-preserving design while layering in cryptographic identity and on-chain verification required solving four architectural challenges:

1. **Bridging Native Kotlin and Dart:** Proofmode for Android is written in Kotlin, while the location_protocol reference package is written in Dart. To use the Dart library to build the attestation records directly inside the app, I structured the integration around a **Presentation-Domain-Data** layering pattern. Proofmode's existing Kotlin codebase continues to own the Presentation and Data layers: capturing media and sensor readings, storing proofsets locally, and handling cryptographic signing so private keys never leave native Android. To run the Dart package as a pure **Domain layer** alongside it, I embedded a headless [FlutterEngine](https://api.flutter.dev/javadoc/io/flutter/embedding/engine/FlutterEngine.html){target="_blank" rel="noopener"} that executes Dart as a [UI-free background service](https://vibe-studio.ai/insights/headless-flutter-apps-for-background-services){target="_blank" rel="noopener"}, connected to Kotlin over a MethodChannel bridge. Isolated from any interface or storage concerns, the Dart layer takes the raw capture data passed across the bridge, runs schema and spatial validation, and handles the business logic of assembling and encoding the final location attestation record.

2. **Solving Web3 Identity with Embedded Wallets:** Identity is the biggest onboarding hurdle in Web3. [Seed phrases, wallet setup, and unfamiliar crypto concepts](https://rohitnishad.com/decentralized-but-usable){target="_blank" rel="noopener"} routinely turn non-technical users away before their first interaction with a blockchain. Your Web3 identity is represented by your **wallet address**, a portable way to prove who you are without a middleman, and a digital signature confirms that data hasn't been altered after you authorized it. To make those signatures, users need a [Web3 wallet](https://easierdata.org/notebooks/integrating_the_location_protocol_framework#Web3-Wallets){target="_blank" rel="noopener"}. Asking everyday Proofmode users to generate a private key, back up a 12-word recovery phrase, and import it into a wallet app is a non-starter. To avoid that, I integrated [Privy](https://www.privy.io/){target="_blank" rel="noopener"}, an authentication and wallet service that creates non-custodial **embedded wallets** right inside the app. Under the hood, an embedded wallet is a standard Ethereum Externally Owned Account (EOA), which is a cryptographic key pair and wallet address created automatically when a user signs in with an email address or phone number. Privy manages key generation, recovery, and signing behind the scenes without ever taking custody of the user's keys, giving Proofmode users a persistent cryptographic identity with none of the usual crypto setup.

3. **Abstracting Away Gas Fees:** Once a user has a Web3 identity, the next obstacle is submitting on-chain attestations. Writing data to a blockchain is an append-only operation that requires the network to reach consensus and lock in the record as an immutable receipt, and [interacting with the Ethereum blockchain](https://easierdata.org/notebooks/integrating_the_location_protocol_framework#Interacting-with-the-Ethereum-Blockchain){target="_blank" rel="noopener"} requires paying a "gas fee" in the network's native currency. Buying cryptocurrency just to log a verified photo is a complicated, multi-step dead end for most people. While Privy offers gas sponsorship on other platforms, its Kotlin SDK does not support client-side gas sponsorship out of the box without running a relay server, which was another reason to look elsewhere. To remove that barrier, I integrated [ZeroDev](https://www.zerodev.app/){target="_blank" rel="noopener"}, an account abstraction and smart account platform that uses paymaster services to cover gas fees behind the scenes.

4. **Keeping the Signer Identity Clean (ERC-4337 & EIP-7702):** Wiring Privy and ZeroDev together immediately created a provenance problem. On Ethereum, the account that submits and pays gas for a transaction is normally the account recorded on-chain as the sender. In my early tests using a relayer or a standard smart account setup, on-chain attestations either showed up under a shared sponsor wallet or split the user's identity across a separate smart contract address instead of their original Privy wallet address. That undermined cryptographic provenance, since a user's off-chain signatures and on-chain attestations would not map cleanly back to the same wallet address. Solving this required combining two Ethereum standards. [ERC-4337](https://docs.erc4337.io/index.html){target="_blank" rel="noopener"} separates gas payment from transaction signing so a third-party paymaster can cover fees, though on its own it traditionally required deploying a separate smart contract wallet at a brand-new address. [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702){target="_blank" rel="noopener"} closes that gap by letting an existing EOA delegate execution to a smart contract while keeping the user's original wallet address intact. In practice, getting this right came down to a tight handoff between the two platforms. ZeroDev checks whether the user's EOA is already delegated, wraps the attestation call into a sponsored UserOperation using its Kernel smart account contract and paymaster, and broadcasts it through its bundler. Meanwhile, Privy stays strictly in charge of identity and signing, using the user's embedded key to sign the one-time EIP-7702 authorization and each UserOperation. With that split in place, ZeroDev covers the gas while the user's original Privy wallet address lands on-chain as the attester.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_2_privy_zerodev_signing_flow.svg" target="_blank" rel="noopener" title="Open full-size diagram in a new tab"><img src="/posts/2026-12-10/diagram_2_privy_zerodev_signing_flow.svg" alt="Sequence diagram of a sponsored on-chain attestation. The Proofmode client checks EIP-7702 delegation, Privy signs the one-time authorization and each UserOperation, ZeroDev's paymaster and bundler submit a Type 4 transaction, and EAS records the attestation with the user's own wallet as attester." style="width: 100%;" /></a>
<figcaption><p>Sponsored on-chain attestation: Privy handles identity and signing while ZeroDev covers gas, so the user's own wallet address is recorded as the attester. <em>(Click the diagram to open it full-size in a new tab.)</em></p></figcaption>
</figure>

## Turning Proofsets into Location Stamps with Local CIDs

With the Web3 plumbing in place, I built the off-chain and on-chain location attestation flows inside Proofmode. For the user, the setup stays minimal: turn on location sharing (so latitude and longitude coordinates are recorded in the proofset metadata and embedded in the file's C2PA manifest, an open standard for cryptographically signed media provenance) and sign in with an email address or phone number to register the embedded wallet.

At the center of the protocol is the **Location Protocol payload**, which consists of spatial data plus optional metadata. When cryptographically signed, that payload becomes a verifiable **Location Claim** (or Location Attestation) asserting that an event occurred at a specific place and time, signed by a specific wallet address. A **Location Stamp** is the supporting evidence that backs up that claim so others can evaluate it.

When you capture media in Proofmode, the app runs a set of background processes that collect **proof artifacts** describing the device's state at the moment of capture: GPS coordinates, network context, device make and model, camera sensor data, PGP signatures, Play Integrity attestations, and notary records like OpenTimestamps and Nostr. Bundled together, these artifacts form a **proofset**, which serves as Proofmode's Location Stamp.

That brought up one more blocker: how to reference a proofset inside a Location Protocol payload. Embedding binary media files directly on-chain isn't practical, so referencing the proofset by its **Content Identifier (CID)** is the durable, lightweight approach. A CID is a cryptographic hash that acts as a file fingerprint; changing even a single pixel of a photo produces a completely different CID.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_3_claim_vs_stamp_anatomy.svg" target="_blank" rel="noopener" title="Open full-size diagram in a new tab"><img src="/posts/2026-12-10/diagram_3_claim_vs_stamp_anatomy.svg" alt="Anatomy of a Location Claim versus a Location Stamp. The lightweight claim holds the four base Location Protocol fields, the attestation envelope, and a proofset CID pointer; the evidence stamp holds the captured media with its C2PA manifest, device and notary proof artifacts, and the local CID manifest." style="width: 100%;" /></a>
<figcaption><p>A lightweight Location Claim points to the heavier Location Stamp (the proofset) through its top-level CID. <em>(Click the diagram to open it full-size in a new tab.)</em></p></figcaption>
</figure>

Previously, Proofmode had to upload each proof artifact to Filebase just to get a CID, and that CID was never saved alongside the local proofset. Generating a **local CID manifest** upfront, without relying on external services, changed that workflow. Proofmode now saves a local JSON manifest containing the CID of the captured media, each individual proof artifact, and a top-level CID representing the entire proofset. If a user later uploads the bundle to IPFS, they can share a specific artifact's CID or hand over the top-level proofset CID so anyone can retrieve and verify the whole package. Binding that CID inside the on-chain Location Claim lets verifiers check who attested to the coordinates and timestamp first before downloading any media.

To generate these CIDs locally and offline, I built a dedicated Rust module ([android-cid-lib](https://gitlab.com/guardianproject/proofmode/proofmode-android/-/blob/main/android-cid-lib/README.md?ref_type=heads){target="_blank" rel="noopener"}) on top of rust-unixfs. It handles chunking the media files and hashing the UnixFS directory structure directly on the device, compiles into a native shared library, and connects to Kotlin through auto-generated [**UniFFI**](https://mozilla.github.io/uniffi-rs/latest/){target="_blank" rel="noopener"} bindings. Keeping this hashing logic in a standalone Rust library also makes it easy to reuse later in Proofmode for iOS and any other tooling wanting offline IPFS CID computation tools.

## Where the Engineering Effort Actually Went

None of the engineering complexity above comes from the Location Protocol specification itself. The protocol is simple and lightweight. Almost all of the heavy lifting came from scaffolding decentralized app infrastructure on mobile so that everyday users never have to think about it.

Without the technical jargon, here is everything that had to be built to make this work inside Proofmode:

1. A translator that lets Proofmode's native Android app talk directly to the Location Protocol software library on the phone.
2. A simple email or phone login that quietly creates a secure digital signing identity without forcing users to manage passwords or recovery phrases.
3. A behind-the-scenes sponsorship system that covers blockchain network fees so users never have to buy or hold cryptocurrency.
4. An identity-preserving signing flow that ensures every public record stays permanently tied to the actual person who captured the photo, not the service paying the fee.
5. An offline fingerprinting tool that generates a tamper-proof digital ID for every photo and its supporting evidence directly on the device.
6. A packaging pipeline that bundles those coordinates, fingerprints, and device signals into a single, portable record ready for public verification.

Stitching those six pieces together inside a production Android codebase is where most of the engineering time went. Unlike a greenfield prototype where everything runs online in one place, Proofmode has to work reliably when a phone is in airplane mode, recover cleanly when network requests drop mid-sync, and keep native Kotlin, a headless Dart engine, and a compiled Rust library working together across Android builds and device lifecycles. Every background queue, wallet delegation check, and retry path had to be engineered so that all of that machinery stays invisible when someone opens the camera and takes a photo.

## From Capture to Verification

Once you actually use the app, all of that infrastructure fades into the background. Using it comes down to three steps:

1. **Capture & Attest:** With location sharing turned on and your account signed in, you take a photo in Proofmode just like you normally would. In the background, Proofmode gathers the device's proof artifacts into a proofset, calculates the local CID manifest, and signs a Location Protocol attestation tying your coordinates, timestamp, and proofset CID to your wallet address.
2. **Inspect on EAS:** When synced on-chain, that signed attestation is published to the Ethereum Attestation Service (EAS), where anyone can view the permanent public record. It confirms which wallet address signed it, when it was anchored, where it was captured, and the exact CID of the underlying proofset.
3. **Verify on ProofCheck:** Anyone reviewing the media can pass that bare CID (or drop the proofset or captured media file with its embedded C2PA data) into [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} to verify that the photo hasn't been altered, that the device signatures check out, and that the proofset matches the CID referenced in the location attestation.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-10/diagram_4_capture_to_verification.svg" target="_blank" rel="noopener" title="Open full-size diagram in a new tab"><img src="/posts/2026-12-10/diagram_4_capture_to_verification.svg" alt="End-to-end flow in three stages. Capture and attest on-device and offline; sync the claim to EAS and pin the proofset to IPFS and Filecoin; then verify independently by querying EAS or geo-index and checking the CID at check.proofmode.org." style="width: 100%;" /></a>
<figcaption><p>From capture to verification: on-device attestation, public anchoring on EAS and IPFS/Filecoin, and independent third-party verification. <em>(Click the diagram to open it full-size in a new tab.)</em></p></figcaption>
</figure>

## Why Open, Verifiable Location Matters in Practice

The bigger shift comes from combining decentralized storage, the Location Protocol's open spatial format, and Proofmode's existing proof artifacts. Storing a proofset on IPFS and Filecoin with content addressing (CIDs) keeps the files tamper-evident and available without a central server. Anchoring that CID in a standardized Location Protocol payload turns the capture into a portable, implementation-agnostic spatial record built on established geospatial standards, reinforcing cross-correlation, integrity, and authenticity across the whole bundle. Because the protocol separates lightweight Location Claims from the heavier Location Stamps that back them, tools like [geo-index](https://github.com/DecentralizedGeo/geo-index){target="_blank" rel="noopener"} and standard GIS software can query and index claims by area, time, and wallet address across apps without downloading media bundles up front.

When all of that mobile cryptographic plumbing stays out of the way, verifiable location stops feeling like a niche Web3 feature and starts acting like practical evidence that anyone can independently audit. An editor [vetting breaking disaster footage](https://www.indexoncensorship.org/2026/10/nepal-ai-journalism-verification/){target="_blank" rel="noopener"} can inspect the signed Location Claim and verify the proofset CID at [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} before publishing, confirming the images came from a real device at that location rather than a generative model. A local community or citizen science group can pool verifiable observations of a recurring neighborhood flood onto a shared GIS map, combining Proofmode captures with reports from other Location Protocol apps without relying on a central platform to host the records. It applies to everyday situations too, like confirming a field crew finished work on site or documenting an apartment's condition during a move-out walkthrough, which I actually used this build to do myself. Instead of leaving questions around when a camera-roll photo was taken or whether it was altered, both sides get a tamper-evident spatial record tied to a specific place, time, and wallet address.

In **Part 2** of this series, I will shift from architecture to a hands-on walkthrough. I will cover how to configure your wallet and settings in Proofmode, how auto-sync handles attestations automatically, and how to use the manual attestation and upload tools I built when you want more control.
