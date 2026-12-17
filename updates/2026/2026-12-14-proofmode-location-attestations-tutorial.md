---
title: How to Set Up and Create Verifiable Location Attestations in Proofmode for Android

layout: post

date: 14, December 2026

author: Seth Docherty

sub_heading: ""

tags:

  - Proofmode

  - Location Protocol

  - Proofs

  - Filecoin

  - Filebase
---

# How to Set Up and Create Verifiable Location Attestations in Proofmode for Android

In this tutorial, you'll set up Proofmode for Android to create Location Claims, signed records of where and when a photo was taken, and then verify them on public tools. [Part 1](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location){target="_blank" rel="noopener"} covers how these features were built.

Proofmode already captures your photo, its C2PA Content Credentials, and the device signals in its proofset. The Location Protocol adds a small, signed record of where and when, tied to your wallet address and to that proofset's CID, that any app can read and anyone can check.

That matters whenever someone needs to confirm a photo's place and time without taking your word for it, from aid groups vetting field footage after [Hurricane Otis in Acapulco](https://proofmode.org/blog/hurricane-otis-proofmode){target="_blank" rel="noopener"} to a renter documenting a move-out. Pairing those signed records with decentralized storage such as IPFS and Filecoin keeps the evidence behind them retrievable by anyone who needs to check it.

**In this guide, we will:**

- **Configure** Proofmode location sharing, Location Protocol attestations, local CID generation, a wallet, sponsored transactions, an auto-attest mode, and Filebase for decentralized backup storage.
- **Capture** media with both the hands-free automatic workflow and the per-observation manual workflow.
- **Verify** the results on the Ethereum Attestation Service (EAS) explorer, both on-chain and with a downloaded off-chain attestation, and on [ProofCheck](https://check.proofmode.org/){target="_blank" rel="noopener"}.

## Before You Start

### Prerequisites

You do not need any prior blockchain experience to complete this walkthrough. Before opening the app, make sure you have:

- **Proofmode installed** on an Android device. All three Google Play tracks include the Location Protocol features. The testing tracks get new features first:
  - [Official release](https://play.google.com/store/apps/details?id=org.witness.proofmode){target="_blank" rel="noopener"}: the stable version.
  - [Open testing](https://play.google.com/apps/testing/org.witness.proofmode){target="_blank" rel="noopener"}: pre-release features, open to anyone who joins.
  - [Internal testing](https://play.google.com/apps/internaltest/4700946198132073575){target="_blank" rel="noopener"}: the newest builds, available only to invited testers.
- **An email address or phone number** to sign in to your wallet.
- **A free Filebase account** for IPFS backup. We will create the upload token together in Step 6.

This tutorial publishes to **Sepolia Testnet**, a test network.

### Quick Mental Model: Location Claim vs. Location Stamp

[Part 1](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location#turning-proofsets-into-location-stamps-with-local-cids){target="_blank" rel="noopener"} covers these terms in depth. Here's what you need for the steps below.

A **Location Claim** is the signed Location Protocol record: your coordinates, a timestamp and your proofset's CID, signed by your wallet address. It's small, it can be published on-chain or kept as a file, and anyone can check the signature.

A **Location Stamp** is the evidence behind the claim. In Proofmode, that's the **proofset**: your photo plus the proof artifacts collected at capture (GPS, network and device details, PGP signatures, Play Integrity, and notary records).

The photo itself also carries [C2PA Content Credentials](https://opensource.contentauthenticity.org/docs/getting-started/){target="_blank" rel="noopener"}, a signed manifest made of *assertions* (facts about the file, such as how it was created and, with location sharing on, its GPS coordinates). Proofmode hashes those assertions and signs the manifest on the device. If the file or any assertion changes, the signature no longer matches. Proofmode for Android is [conformant at C2PA's Assurance Level 1](https://proofmode.org/blog/proofmode-android-conformant){target="_blank" rel="noopener"}, which means verifiers can have more confidence that the software and hardware that signed the manifest weren't compromised.

The Location Claim points to the Location Stamp by the proofset's CID, so a verifier can check who made the claim before downloading any media.

Proofmode can publish a Location Claim in three ways:

| **Mode** | **What it does** | **Best used when** |
| :- | :- | :- |
| **Off-chain** | Signs the Location Claim on your device and saves the signed file locally | You want instant, private signing and will share the file only with chosen recipients |
| **On-chain** | Publishes the signed claim to EAS on your selected network | You want a permanent, public record that anyone can look up |
| **Both** | Signs off-chain first, then publishes on-chain | You want a local file plus a public record |

## Part A: Configure Proofmode

### Step 1: Open Location Settings and Enable Location Sharing

First, we need Proofmode to record GPS coordinates with each capture, so every proofset has a location to attest.

1. Open Proofmode on your Android device.
2. Open settings. On first launch, walk through the onboarding screens until you reach the privacy screen (**We care about your privacy**), then tap **Settings**. If you have already onboarded, tap the **Settings** (gear) icon at the top of the main screen.
3. **Check:** you see the Settings grid headed "Strengthen your verifiability or privacy by controlling metadata."
4. Tap the **LOCATION** tile.
5. **Check:** the screen title reads **Location**, with sections for **Location**, **Location Protocol**, and **Wallet Settings**.
6. Turn on **Enable location sharing**.
7. When Android asks for location access, choose **While using the app**. On Android 12 and later, keep **Precise** selected.

**Check:** The **Enable location sharing** toggle is on, and the summary underneath reads: *"GPS coordinates are saved with your media and can be attested."*

:::{tip}
On the Settings grid, long-press the **LOCATION** tile to turn location sharing on or off without opening the screen. A normal tap opens the Location screen. Once Filebase is set up, long-pressing **AUTO SYNC** turns automatic uploads on or off the same way.
:::

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/01_settings_grid.png" title="Click to expand"><img src="/posts/2026-12-14/01_settings_grid.png" alt="Proofmode Settings grid headed 'Strengthen your verifiability or privacy by controlling metadata', with tiles for Notary, Location, Phone, Network, Credentials, Block AI, Auto Import, and Auto Sync." /></a>
</div>
<figcaption><p>The Settings grid. Tap <strong>LOCATION</strong> to open the Location screen; <strong>AUTO SYNC</strong> is where Filebase is set up in Step 6. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 2: Turn On Location Protocol and Local IPFS CID

With location sharing active, Proofmode saves coordinates in your proofset, but it is not yet signing Location Claims or fingerprinting your files. Next, we will turn on both.

1. In the **Location Protocol** section, turn on **Location Protocol attestation**.
2. Check that **Local IPFS CID** is also on. Proofmode switches it on automatically the first time you enable Location Protocol.

**Check:** The summaries read *"Location attestations can be signed and published for your media"* and *"IPFS content IDs are computed and saved with each proof set."* The **Auto-attest on capture** and **Wallet Settings** rows are now available.

**Why this matters:** A CID is a fingerprint of your photo and its proofs. Change one pixel and the CID changes. Proofmode computes it on your phone, even offline, so your Location Claim can point to the exact proofset it describes.

:::{admonition} Technical detail
:class: note
android-cid-lib (Rust, compiled for Android) hashes files into IPFS UnixFS CIDs offline, so the local CID matches the one Filebase returns after upload. See [Part 1](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location#turning-proofsets-into-location-stamps-with-local-cids){target="_blank" rel="noopener"}.
:::

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/02_location_settings.png" title="Click to expand"><img src="/posts/2026-12-14/02_location_settings.png" alt="The Proofmode Location screen with Enable location sharing, Location Protocol attestation, and Local IPFS CID switched on, plus the Auto-attest on capture and Wallet Settings rows." /></a>
</div>
<figcaption><p>The Location screen with location sharing, Location Protocol attestation, and Local IPFS CID switched on. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 3: Connect Your Wallet

Every Location Claim needs a signer so others can check *who* made it. Proofmode uses Privy to create a wallet for you when you sign in with your email address or phone number. There is nothing to install and no recovery phrase to write down.

1. On the **Location** screen, tap the **Wallet Settings** row.
2. **Check:** the Wallet Settings screen shows **Not connected** and a **Connect Wallet** button.
3. Tap **Connect Wallet**. The **Log in or sign up** sheet opens.
4. The first time, a short three-screen guide introduces the wallet. Tap **Next**, **Next**, then **Get Started**. Tick **Don't show this guide again** to skip it next time.
5. Tap **LOGIN WITH EMAIL** or **LOGIN WITH SMS**.
6. Enter your email address or phone number and tap **SEND CODE**.
7. Enter the 6-digit code you receive. Proofmode checks it as soon as you type the last digit. If nothing happens, tap **Verify**.

**Check:** Wallet Settings shows **Wallet addr: 0x1234…abcd** with a copy icon and a **Disconnect** button. Back on the Location screen, the Wallet Settings row reads **Connected: 0x…**.

**Why this matters:** Your wallet address is the public identity on every Location Claim you sign. Anyone can check a claim's signature against it, and it stays the same across every capture. [Part 1](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location#solving-web3-identity-with-embedded-wallets){target="_blank" rel="noopener"} explains how Proofmode creates and protects it.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/03_login_method.png" title="Click to expand"><img src="/posts/2026-12-14/03_login_method.png" alt="The Log in or sign up sheet over Wallet Settings, with LOGIN WITH EMAIL and LOGIN WITH SMS buttons." /></a>
<a href="/posts/2026-12-14/04_verification_code.png" title="Click to expand"><img src="/posts/2026-12-14/04_verification_code.png" alt="The Log in or sign up sheet asking for a 6-digit verification code, with VERIFY and RESEND CODE buttons." /></a>
</div>
<figcaption><p>Signing in. Choose email or SMS (left), then enter the 6-digit code you receive (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/05_wallet_connected.png" title="Click to expand"><img src="/posts/2026-12-14/05_wallet_connected.png" alt="Wallet Settings after sign-in, showing Wallet addr 0x06ab…7a1d with a copy icon, a Disconnect button, Network set to Sepolia Testnet, View Transactions and View EAS Attestations buttons, and Sponsor transactions switched on." /></a>
</div>
<figcaption><p>Wallet Settings after sign-in, with your wallet address, <strong>Sepolia Testnet</strong> selected, and <strong>Sponsor transactions</strong> on. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 4: Confirm Your Network and Sponsored Transactions

Still on **Wallet Settings**, confirm where your on-chain claims will be published and who covers the cost.

1. Under **Network**, confirm that **Sepolia Testnet** is selected. It is the default, so you should not need to change anything.
2. Under **Gas sponsorship**, confirm that **Sponsor transactions** is on. It is on by default.
3. Leave **Override ZeroDev Project ID** blank.

**Check:** **Network** shows **Sepolia Testnet**, and **Sponsor transactions** is on with the summary *"On-chain attestations use sponsored gas when available."*

**Which network?** A network is a public ledger where on-chain claims are recorded. Test networks like **Sepolia Testnet** behave like the real thing but use tokens with no value, so they are the right place to learn. Production networks (Ethereum Mainnet, Base, Arbitrum One) create permanent public records for real deployments. Your wallet address is the same on every network, so choose the one where the people checking your claims will look. With **Sponsor transactions** on, the **Network** list shows only the networks your sponsor covers.

**Sponsored transactions:** Publishing on-chain normally costs a small network fee, called a "gas fee." With **Sponsor transactions** on, a sponsoring project pays it for you. ([How Proofmode abstracts away gas fees](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location#abstracting-away-gas-fees){target="_blank" rel="noopener"})

**Override ZeroDev Project ID** lets a different project, such as a workshop or partner organization, sponsor your submissions. Leave it blank to use Proofmode's built-in sponsor.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/06_network_dropdown.png" title="Click to expand"><img src="/posts/2026-12-14/06_network_dropdown.png" alt="Wallet Settings with the Network dropdown open, listing Sepolia Testnet, Arbitrum Sepolia, Optimism Sepolia, Base Sepolia, and Ink Sepolia." /></a>
<a href="/posts/2026-12-14/07_gas_sponsorship_info.png" title="Click to expand"><img src="/posts/2026-12-14/07_gas_sponsorship_info.png" alt="The Gas sponsorship info dialog explaining that sponsored transactions let Proofmode pay network gas for on-chain attestations through ZeroDev." /></a>
</div>
<figcaption><p>The <strong>Network</strong> list with sponsorship on (left), and the <strong>Gas sponsorship</strong> info dialog (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 5: Choose an Auto-Attest Mode

Now we decide whether Proofmode attests every capture automatically, and in which mode. Auto-attest is off by default; this is the step that turns on the hands-free flow from Part 1.

1. Press **Back** to return to the **Location** screen.
2. Tap **Auto-attest on capture**.
3. Choose a mode:
   - **Off** (default): nothing is attested automatically. Use this if you prefer to pick which captures to attest (Step 8).
   - **Off-chain only**
   - **On-chain only**
   - **Both (off-chain then on-chain)**: choose this for the tutorial, so you have one of each kind of claim to verify in Part C.

**Check:** Tap **Auto-attest on capture** again. Your chosen mode is selected.

If you capture with auto-attest on but no wallet connected, Proofmode shows a **Wallet not connected** dialog with **Connect wallet** and **Turn off auto-attest** options. That capture is not attested, but you can attest it later with the manual workflow.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/08_autoattest_picker.png" title="Click to expand"><img src="/posts/2026-12-14/08_autoattest_picker.png" alt="The Auto-attest on capture dialog listing Off, Off-chain only, On-chain only, and Both (off-chain then on-chain), with the note 'Enabling auto-attest requires a connected wallet.'" /></a>
</div>
<figcaption><p>The <strong>Auto-attest on capture</strong> dialog. Off is the default; pick <strong>Both</strong> for this tutorial. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 6: Connect Filebase for IPFS Backup

A Location Claim references your proofset's CID. For anyone to retrieve the proofset by that CID, a copy needs to live on IPFS, a public network where files are found by their fingerprint instead of a web address. [Filebase](https://filebase.com/){target="_blank" rel="noopener"} is a storage service that keeps that copy online ("pins" it) for you. Proofmode uploads to your own Filebase account, so first we create an upload token.

1. Go to the [Filebase sign-up page](https://console.filebase.com/signup){target="_blank" rel="noopener"} and create an account.
2. Create an authentication token by opening **Access Keys**, then **Choose Bucket to Generate Token** ([Filebase's instructions](https://filebase.com/docs/ipfs/pinning-service-api#authentication){target="_blank" rel="noopener"}). Tokens belong to one bucket, so [create a bucket](https://filebase.com/docs/get-started/create-a-bucket){target="_blank" rel="noopener"} first if you do not have one.
3. In Proofmode, return to the Settings grid and tap **AUTO SYNC**.
4. Copy the token from Filebase and paste it into **IPFS Bearer Token**. Leave the S3 fields (**Access Key**, **Secret Key**, **Bucket Name**) empty.
5. Tap **TEST CONNECTION**.
6. **Check:** the message *"IPFS connection test successful!"* appears, and **Automatic uploads** and **Include media** switch on.
7. Optional: turn off **Automatic uploads** if you would rather upload only the captures you choose (Step 8).
8. Press **Back** to save. There is no Save button.

**Automatic uploads** and **Include media** stay unavailable until the connection test passes. Media larger than 25 MB is skipped, but its proofs still upload.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/09_auto_sync_filebase.png" title="Click to expand"><img src="/posts/2026-12-14/09_auto_sync_filebase.png" alt="The Auto Sync screen with empty Access Key, Secret Key, Bucket Name, and IPFS Bearer Token fields, and the Automatic uploads and Include media toggles switched off." /></a>
<a href="/posts/2026-12-14/09b_auto_sync_connected.png" title="Click to expand"><img src="/posts/2026-12-14/09b_auto_sync_connected.png" alt="The Auto Sync screen with a masked IPFS Bearer Token entered, Bucket Name left empty, Automatic uploads and Include media switched on, and the message 'IPFS connection test successful!' above the TEST CONNECTION button." /></a>
</div>
<figcaption><p>The <strong>Auto Sync</strong> screen before setup (left), and after pasting the token into <strong>IPFS Bearer Token</strong> and passing <strong>TEST CONNECTION</strong> (right), which unlocks the upload toggles. <em>(Click to expand.)</em></p></figcaption>
</figure>

## Part B: Capture Verifiable Media

### Step 7: Capture Media with the Automatic Workflow

If you chose an auto-attest mode in Step 5 and left **Automatic uploads** on in Step 6, all you do is take the photo. Proofmode signs the claim and uploads the proofset in the background.

1. From the main gallery screen, tap the camera button (bottom right) and take a photo. Give your phone a few seconds outdoors or near a window so it has a clean GPS fix.
2. Tap the gallery icon next to the shutter button to return to the gallery. Then tap the new photo and tap the **ⓘ** info icon (top right) to open its details.

**Check:** The details list **CID Manifest**, **Off-chain Location Attestation**, **On-chain Location Attestation**, and **Filebase Uploads**. While work is still running, you will see *"Attestation in progress…"* or *"Uploading to Filebase…"*.

Behind the scenes, Proofmode runs a four-part sequence without an extra tap:

1. **Assembles the proofset (Location Stamp):** Collects your photo, GPS coordinates, network and device details, PGP signatures, Play Integrity data, and notary records into a local bundle.
2. **Generates the Local CID Manifest:** Hashes the media and proof files on the device to produce the proofset's root CID.
3. **Signs the Location Claim:** Signs the claim with your wallet, then saves it locally, publishes it on-chain, or both, depending on your mode.
4. **Syncs to IPFS:** Uploads the proofset to Filebase so anyone with the CID can retrieve and check the bundle.

**Troubleshooting: Attestation or Upload Did Not Complete?**

- *"Auto location attestation skipped: location data unavailable for this capture."* The photo had no GPS fix. Retake it outdoors or near a window.
- *"Auto on-chain attestation skipped: open the app to submit on-chain."* On-chain publishing needs Proofmode open. Open the photo and use the manual workflow (Step 8).
- **Wallet not connected** dialog: your wallet session ended. Tap **Connect wallet** and sign in again.
- **Filebase upload failed** dialog: tap **Open settings** and run **TEST CONNECTION** again.

Proofmode keeps your proofset on the device, so you can retry any of these from Step 8 without recapturing.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/10_proof_detail_rows.png" title="Click to expand"><img src="/posts/2026-12-14/10_proof_detail_rows.png" alt="A captured photo's details panel listing the CID Manifest, Off-chain Location Attestation, On-chain Location Attestation, and Filebase Uploads rows, with links to view the proofset and the uploaded media." /></a>
</div>
<figcaption><p>A photo's <strong>ⓘ</strong> details, with the <strong>CID Manifest</strong>, <strong>Off-chain Location Attestation</strong>, <strong>On-chain Location Attestation</strong>, and <strong>Filebase Uploads</strong> rows. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 8: Take Full Control with the Manual Workflow

You will not always want every photo uploaded to IPFS or published on-chain. For example, you might take twenty photos during a site inspection or apartment walkthrough and only want to publish the three sharpest frames. I built manual upload and attestation controls into each photo's view specifically for this kind of per-observation control.

When you open a photo, four icons run along the bottom of the screen, from left to right: **Share**, **Filebase upload** (cloud), **On-chain signature**, and **Off-chain signature**.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/11_proof_action_bar.png" title="Click to expand"><img src="/posts/2026-12-14/11_proof_action_bar.png" alt="The bottom bar of a photo opened from the gallery, with four icons: Share, Filebase upload, On-chain signature, and Off-chain signature." /></a>
</div>
<figcaption><p>A photo opened from the gallery. The bottom bar holds <strong>Share</strong>, <strong>Filebase upload</strong>, <strong>On-chain signature</strong>, and <strong>Off-chain signature</strong>. <em>(Click to expand.)</em></p></figcaption>
</figure>

:::{tip}
**Process several photos at once.** In the gallery, long-press a photo to start selecting, then tap any others you want. The same four icons appear along the bottom of the screen and act on every selected photo.
:::

#### Manually Upload the Proofset to Filebase

1. In the gallery, tap the photo you want to publish.
2. Tap the **Filebase upload** icon (cloud, second from left).

**Check:** The message *"Uploaded to Filebase"* appears. If Filebase is not set up yet, a **Filebase not configured** dialog offers **Configure**, which opens Step 6's screen.

#### Manually Create a Location Attestation

1. With the same photo open, tap **Off-chain signature** (fourth icon) for a private signed file, or **On-chain signature** (third icon) to publish on Sepolia Testnet.
2. For on-chain, keep Proofmode open until the confirmation appears.

**Check:** The message *"Location attested off-chain"* or *"Location submitted on-chain"* appears, and the matching row shows up under **ⓘ**. If you see *"…attestation did not complete"*, tap the icon again. Your proofset and any upload are unaffected.

:::{tip}
**Field reliability.** Your proofset and local CID manifest are created on the device before any network call happens. You can capture photos completely offline in the field, review them later on Wi-Fi, and upload or attest only the captures you decide to publish.

One caveat: a photo's coordinates are recorded when Proofmode signs its Content Credentials, which isn't always the moment you took it. With remote signing, for example, signing waits until you're back online. The recorded location may not match exactly where the photo was taken.
:::

## Part C: Inspect and Verify Your Results

Creating a verifiable record only matters if someone else can check it without trusting you or installing Proofmode. Here is how to verify all three layers of what you just created: an on-chain EAS record, a downloaded off-chain EAS attestation, and the photo itself on ProofCheck.

### Step 9A: Inspect an On-Chain Attestation on the EAS Explorer

If you attested **On-chain** (or **Both**), your Location Claim is recorded on EAS for Sepolia Testnet.

1. Open the photo, tap **ⓘ**, then tap **On-chain Location Attestation** to expand it.
2. Tap **View on EAS Scan**. To browse every claim from your wallet, use **Wallet Settings** → **View EAS Attestations** instead.
3. **Check:** an attestation page opens on [sepolia.easscan.org](https://sepolia.easscan.org/){target="_blank" rel="noopener"}.
4. Verify these fields on the attestation page:
   - **FROM:** your wallet address, matching **Wallet addr** in Proofmode.
   - **CREATED:** when the claim was recorded on-chain.
   - **DECODED DATA:** the Location Protocol fields, including **Location** (your coordinates), **Recipe_payload**, which holds your proofset's root CID, and **Media_data**, which holds the photo's own CID.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/14_onchain_row.png" title="Click to expand"><img src="/posts/2026-12-14/14_onchain_row.png" alt="The expanded On-chain Location Attestation row in a photo's details, reading 'Sepolia Testnet — Tap to view', with View on EAS Scan and View transaction links above the confirmed attestation record." /></a>
</div>
<figcaption><p>The expanded <strong>On-chain Location Attestation</strong>. Tap <strong>View on EAS Scan</strong> to open the record. <em>(Click to expand.)</em></p></figcaption>
</figure>

<figure class="align-center post-diagram">
<a href="/posts/2026-12-14/15_eas_onchain_attestation.png" title="Click to expand"><img src="/posts/2026-12-14/15_eas_onchain_attestation.png" alt="An Onchain Attestation page on sepolia.easscan.org, showing the UID, CREATED timestamp, schema #4240, the signer's address under FROM, and decoded data for Lp_version, Srs, Location_type, Location, Event_timestamp, Recipe_type, Recipe_payload, Media_type, Media_data, and Memo, followed by the transaction ID." /></a>
<figcaption><p>The on-chain Location Claim on EAS Scan, with the signer under <strong>FROM</strong>, the <strong>CREATED</strong> time, and the decoded Location Protocol fields. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 9B: Export and Verify an Off-Chain Attestation on EAS

Not every photo belongs on a public ledger. A renter documenting a move-out, or a reporter sharing footage with an editor before publication, may want the claim to stay private until they hand it over. An off-chain Location Claim is a signed file that stays on your phone until you share it, and anyone you send it to can check it on EAS.

1. Open the photo, tap **ⓘ**, then tap **Off-chain Location Attestation** to expand the signed record.
2. Tap the **Download** icon to save the file (named `<hash>.lp.offchain.json`), or the **Share** icon to send it straight to your recipient by email or a messaging app.
3. The recipient opens the EAS explorer for the network the file was signed on, which the file records as its chain ID. For Sepolia Testnet (chain ID 11155111), that's [sepolia.easscan.org/tools](https://sepolia.easscan.org/tools){target="_blank" rel="noopener"}.
4. In **Verify offchain attestation**, they drag and drop the file onto the drop zone.

**Check:** EAS Scan opens an **Offchain Attestation** page marked **Private**. **FROM** shows your wallet address, and **DECODED DATA** lists your **Location**, **Event_timestamp**, **Recipe_payload** (your proofset's root CID) and **Media_data** (the photo's CID).

If anyone alters a single digit in the coordinates, swaps the proofset CID, or edits the timestamp inside that file, the signature check fails.

:::{admonition} Technical detail
:class: note
Off-chain and on-chain claims carry the same kind of signature. EAS can also timestamp an off-chain claim's ID on-chain later, which proves it existed by a given time without revealing its contents.
:::

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/12_offchain_attestation.png" title="Click to expand"><img src="/posts/2026-12-14/12_offchain_attestation.png" alt="The Off-chain Location Attestation row expanded in a photo's details, showing the signed JSON record (signer, and a sig.domain with chainId 11155111 for Sepolia) with Download and Share icons above it." /></a>
</div>
<figcaption><p>The expanded <strong>Off-chain Location Attestation</strong>, showing the signed record with the <strong>Download</strong> and <strong>Share</strong> icons. <em>(Click to expand.)</em></p></figcaption>
</figure>

<figure class="align-center post-diagram">
<a href="/posts/2026-12-14/13_verify_offchain_easscan.png" title="Click to expand"><img src="/posts/2026-12-14/13_verify_offchain_easscan.png" alt="EAS Scan's Verify offchain attestation result on Sepolia: an Offchain Attestation page marked Private, with the UID, created timestamp, schema #4240, the signer's address under FROM, and decoded data for Lp_version, Srs, Location_type, Location, Event_timestamp, Recipe_type, Recipe_payload, Media_type, Media_data, and Memo." /></a>
<figcaption><p>EAS Scan's <strong>Verify offchain attestation</strong> result for the downloaded file, showing the signer under <strong>FROM</strong> and the decoded Location Protocol fields. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 9C: Verify the Photo on ProofCheck

An EAS attestation proves *who* made a spatial claim and *which* proofset CID they signed. The final step confirms that the media itself has not been altered.

1. Open the photo, tap **ⓘ**, and under **Filebase Uploads**, long-press **Click to view uploaded media**. Proofmode copies the photo's IPFS link to your clipboard. Long-pressing **Click to view proofset** copies the proofset's link the same way.
2. Open [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} in your browser.
3. Paste the link into **Or enter a URL or IPFS Content ID** and click **Verify**, or drag and drop the proofset ZIP onto the page. To export the ZIP, open the photo, tap **Share**, and choose **Save Zip**.
4. Review the verification report. **SHA256 Hash** confirms the file hasn't been altered, and **C2PA Trusted** confirms its Content Credentials check out. The **Metadata Summary** shows where, when, and on which device the photo was taken.

PGP Signed, Proof Data Present and OpenTimestamps stay unchecked when you verify the photo alone, because they come from the proofset. Drop the proofset ZIP onto ProofCheck to check those too.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-14/16_copy_filebase_link.png" title="Click to expand"><img src="/posts/2026-12-14/16_copy_filebase_link.png" alt="The Filebase Uploads row in a photo's details after long-pressing Click to view uploaded media, with a 'Copied to clipboard' message and a preview of the copied ipfs.filebase.io link." /></a>
</div>
<figcaption><p>Long-press <strong>Click to view uploaded media</strong> to copy the photo's IPFS link. <em>(Click to expand.)</em></p></figcaption>
</figure>

<figure class="align-center post-diagram">
<a href="/posts/2026-12-14/17_proofcheck_result.png" title="Click to expand"><img src="/posts/2026-12-14/17_proofcheck_result.png" alt="ProofCheck results for the photo's IPFS link: a Metadata Summary with location, device, app version, and capture time from C2PA; a thumbnail; and Verification Details with C2PA Trusted, CAWG Present, EXIF, and SHA256 Hash checked." /></a>
<figcaption><p>ProofCheck's report for the photo, with the <strong>Metadata Summary</strong>, a thumbnail, and the <strong>Verification Details</strong>. <em>(Click to expand.)</em></p></figcaption>
</figure>

**Optional: match the photo to your claim.** ProofCheck doesn't compare CIDs. To tie the photo to your Location Claim, check that **Media_data** on the EAS record matches the photo's CID in the CID Manifest. You'll find it in the app under **ⓘ** → **CID Manifest**, or in the `<hash>.ipfs-cids.json` file inside the proofset ZIP. To recompute the CID yourself, add the photo at [dag.ipfs.tech](https://dag.ipfs.tech/){target="_blank" rel="noopener"} with CID v1, fixed 262,144-byte chunks, raw leaves, a balanced DAG, and 1024 children.

## What You Just Accomplished (and Why It Matters)

Take a step back and look at the chain of evidence you just built from a single phone capture:

1. **Tamper-evident media and device context** captured inside a proofset (your Location Stamp).
2. **An offline CID** that fingerprints that entire bundle on your device before it ever touches a server.
3. **Decentralized storage on Filebase via IPFS**, so the proofset stays retrievable by its fingerprint rather than a fragile web link.
4. **A signed Location Claim** on EAS (publicly on-chain or privately off-chain) that binds your coordinates, timestamp, and proofset CID to your own signing identity.

Just as important is what you did not have to do. You never managed private keys for a web3 wallet, paid blockchain network fees, or moved files by hand. Your signing identity stays yours across every claim. Your evidence lives on peer-to-peer storage referenced by content fingerprint rather than a single corporate cloud. And because every claim follows the open [Location Protocol specification](https://spec.decentralizedgeo.org/){target="_blank" rel="noopener"}, downstream tools like [geo-index](https://github.com/DecentralizedGeo/geo-index){target="_blank" rel="noopener"}, the [Astral API](https://docs.astral.global/api-reference/overview){target="_blank" rel="noopener"}, and standard GIS software can discover, query, and map verified captures without downloading gigabytes of photos up front.

## Up Next in Part 3: Verifiable Biodiversity Observations with iNaturalist

Once your phone can produce tamper-evident media paired with standardized, signed spatial claims, a natural question follows: where can those verified records go next? In **Part 3**, I will walk through the **iNaturalist integration** I built for Proofmode, showing how citizen scientists and field researchers can turn Proofmode captures directly into verifiable biodiversity observations without breaking their field workflow.
