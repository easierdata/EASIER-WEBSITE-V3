---
title: Publishing Verifiable Biodiversity Observations to iNaturalist from Proofmode

layout: post

date: 21, December 2026

author: Seth Docherty

sub_heading: ""

tags:

  - Proofmode

  - Location Protocol

  - Proofs

  - iNaturalist

  - Open Science
---

# Publishing Verifiable Biodiversity Observations to iNaturalist from Proofmode

In July 2026, [a commentary in *Nature Ecology & Evolution*](https://www.nature.com/articles/s41559-026-03141-y){target="_blank" rel="noopener"} described an iNaturalist record of a red-winged blackbird in central Brazil, which would have been a first for the country. The bird was actually an epaulet oriole, a common local species. An AI photo editor had "improved" the image and added the red wing patches, and the observer posted it with no intent to deceive. [Press coverage of the commentary](https://www.taipeitimes.com/News/world/archives/2026/07/21/2003861121){target="_blank" rel="noopener"} reported that about 1,400 of iNaturalist's more than 610 million images had been flagged for AI use, and that many more could be going undetected. As AI editing becomes a routine part of taking and sharing photos, that problem is only going to grow.

That same month, while visiting the Cape in Massachusetts, I came across a one-legged gull. If I had taken the picture with my regular camera app and shown it to someone, their first instinct would have been to ask whether it was altered, especially with the rise of AI-generated images. I'd have had no good way to prove it wasn't. So I photographed it with Proofmode, which records when and where a photo was taken along with a fingerprint of the original image, so anyone can verify the attached evidence for themselves and see whether it was altered.

Before posting the photo to [iNaturalist](https://www.inaturalist.org/){target="_blank" rel="noopener"}, I signed a Location Claim for it on Sepolia and uploaded its proofset, the bundle of evidence Proofmode creates, to IPFS. I then copied the identifiers for those proofs into [the observation](https://www.inaturalist.org/observations/388211148){target="_blank" rel="noopener"}, so anyone looking at the gull could trace it back to the original capture. When another user agreed with my ID, I replied with a [ProofCheck](https://check.proofmode.org/#https://ipfs.filebase.io/ipfs/bafybeigketx6saujqxycb3tyb7akoeij7bs2zqatnfmpdn4rjekhmyus74){target="_blank" rel="noopener"} link showing the photo was an unaltered camera capture and not AI-generated. The observation reached Research Grade and was [shared to the Global Biodiversity Information Facility (GBIF)](https://www.gbif.org/occurrence/6480636151){target="_blank" rel="noopener"}, with its proof links attached.

[Part 1](https://easierdata.org/updates/2026/2026-12-10-proofmode-verifiable-location){target="_blank" rel="noopener"} covered how Proofmode creates signed Location Claims, and [Part 2](https://easierdata.org/updates/2026/2026-12-14-proofmode-location-attestations-tutorial){target="_blank" rel="noopener"} walked through setting them up and verifying them. In this third part, you'll connect to your iNaturalist account from within Proofmode, publish a capture as an observation that carries its proofs, and check those proofs from iNaturalist the way any identifier or researcher could.

## Why Verifiable Observations Matter for Open Science

iNaturalist observations do more than fill a personal photo log. Each one starts as a photo or sound recording with a date and a location. Once it has those, and the organism is wild, iNaturalist labels it Needs ID and opens it to the community. Identifiers from around the world suggest what it is, and when more than two-thirds of them agree at the species level, the observation becomes [Research Grade](https://help.inaturalist.org/support/solutions/articles/151000169936){target="_blank" rel="noopener"}. That status can change later if new identifications disagree, or if someone flags a problem with the date, the location, or the photo. My gull followed this path. Another user and I agreed it was a Ring-billed Gull, and it moved from Needs ID to Research Grade.

Research Grade observations with an open license (CC0, CC BY, or CC BY-NC) are shared with [GBIF](https://www.gbif.org/dataset/50c9509d-22c7-4a22-a47d-8c48425ef4a7){target="_blank" rel="noopener"}, the open database that researchers around the world draw on for records of where species occur. From there, they end up in published science. A 2025 review in *BioScience*, [*iNaturalist accelerates biodiversity research*](https://academic.oup.com/bioscience/article/75/11/953/8185761){target="_blank" rel="noopener"}, found that the use of iNaturalist data in peer-reviewed research grew tenfold in five years, drawing on observations from 128 countries and 638 taxonomic families. Most of that research models where species live and how their ranges are shifting. Other studies track invasive species, monitor threatened ones, and document species new to science.

That whole process rests on Research Grade, and Research Grade rests on the photo. Identifiers check whether the organism in the image is the species claimed. They can't check whether the photo was taken where and when the observer says, or whether the image is what the camera recorded. [A 2024 study in *Ecology and Evolution*](https://pmc.ncbi.nlm.nih.gov/articles/PMC11461752/){target="_blank" rel="noopener"} shows why that matters. Checking iNaturalist records of non-native marine species in South Africa, the authors found that Research Grade was a poor guide to whether a record was accurate, and traced part of the uncertainty to the uploaded photos and to where each record was placed on the map. They concluded that records need expert verification before researchers rely on them.

The Brazilian blackbird shows how easily an altered image can enter that process, even when the observer means well. The commentary that described it was led by ecologist Alexander Lees and co-authored by iNaturalist's own Tony Iwane, so the concern is coming from inside the platform as well as from researchers.

iNaturalist allows anyone to [flag an image as artificially generated](https://help.inaturalist.org/en/support/solutions/articles/151000220409){target="_blank" rel="noopener"}, which drops its observation to Casual so it no longer counts as Research Grade, and the community can vote down edited images that no longer show the organism accurately. Both depend on someone noticing. As image generators and editors improve, noticing gets harder, and the records where a mistake does the most damage, such as a first sighting or a species far outside its known range, are the ones identifiers have the least to compare against. Once a record reaches GBIF, it travels into downloaded datasets and models, and a correction made later on iNaturalist doesn't reach the copies already made.

Open science depends on being able to check data back to its source. A photo that carries a signed record of where and when it was taken, plus a fingerprint of exactly what the camera captured, gives identifiers and researchers a check that still works when the image looks convincing. That's what Proofmode adds to an iNaturalist observation.

## Why I Built It Into Proofmode

Copying five proof values into an observation by hand worked for one gull. It doesn't work as a habit, and iNaturalist's own camera can't fill the gap. The iNaturalist app has a basic built-in camera, but none of the C2PA signing that Proofmode does, so anything captured there carries none of the provenance metadata that verification depends on.

iNaturalist does let you import photos from your phone's gallery, so I could capture with Proofmode and bring the photo across. Here's what that looks like.

1. Capture a photo with Proofmode.
2. Leave Proofmode and open the iNaturalist app.
3. Tap the button to create an observation.
4. Pick the photo to import.
5. Fill in the observation's details.
6. Add your notes.
7. Submit the observation.

And that's before copying a single proof value into the observation. Asking people to follow that flow to make verifiable observations is a big ask, and during fieldwork, the time lost switching between apps rules it out. The two-app friction is just too high.

I knew that if Proofmode could create the observation itself, that whole flow could shrink to a couple of taps after capture, with every proof value filled in for you. So I built it into Proofmode. Here's how to use it.

**In this guide, we will:**

- **Connect** Proofmode to your iNaturalist account.
- **Publish** a capture as an iNaturalist observation, with its proof fields filled in for you.
- **Verify** an observation from the iNaturalist side, using the Ethereum Attestation Service (EAS) explorer and ProofCheck.

## Before You Start

### Prerequisites

- **Proofmode for Android with the iNaturalist integration:**
  - [Official release](https://play.google.com/store/apps/details?id=org.witness.proofmode){target="_blank" rel="noopener"}: the stable version.
  - [Open testing](https://play.google.com/apps/testing/org.witness.proofmode){target="_blank" rel="noopener"}: pre-release features, open to anyone who joins.
  - [Internal testing](https://play.google.com/apps/internaltest/4700946198132073575){target="_blank" rel="noopener"}: the newest builds, available only to invited testers.
- **An iNaturalist account:** You can [sign up for free](https://www.inaturalist.org/signup){target="_blank" rel="noopener"}.
- **[The setup from Part 2](https://easierdata.org/updates/2026/2026-12-14-proofmode-location-attestations-tutorial#part-a-configure-proofmode){target="_blank" rel="noopener"}:** Location sharing, Location Protocol attestation with an auto-attest mode that includes on-chain, Local IPFS CID, a connected wallet, and Filebase. Publishing to iNaturalist works without them, but the proof fields will read *none*.
- **Optional: the [iNaturalist Android app](https://play.google.com/store/apps/details?id=org.inaturalist.android){target="_blank" rel="noopener"}** on the same phone, so finished observations open in the app instead of the browser.

### Quick Mental Model: How a Capture Becomes an Observation

iNaturalist lets anyone define [observation fields](https://www.inaturalist.org/observation_fields){target="_blank" rel="noopener"}, which are named values that can be attached to any observation. I created five of them for Proofmode. A field belongs to iNaturalist as a whole, not to one app, so any app or person can use the same fields, and anyone can search for observations that carry them. When Proofmode publishes an observation, it fills in all five for you.

| **iNaturalist field** | **What it holds** | **Where Proofmode gets it** |
| :- | :- | :- |
| [attestation-uid](https://www.inaturalist.org/observation_fields/22322){target="_blank" rel="noopener"} | The UID of the on-chain Location Claim on EAS | The on-chain attestation record |
| [proof-set-cid](https://www.inaturalist.org/observation_fields/22323){target="_blank" rel="noopener"} | The IPFS CID of the whole proofset (the root CID) | The local CID manifest |
| [proof-media-cid](https://www.inaturalist.org/observation_fields/22324){target="_blank" rel="noopener"} | The IPFS CID of the photo itself | The local CID manifest |
| [proof-media-hash](https://www.inaturalist.org/observation_fields/22325){target="_blank" rel="noopener"} | The SHA-256 hash of the original photo | Proofmode's proof record |
| [attestation-network](https://www.inaturalist.org/observation_fields/22326){target="_blank" rel="noopener"} | The network the claim was published on, such as *optimism-sepolia* | The on-chain attestation record |

Proofmode also sets the observation's location and date from the capture. If you leave **Append proof links** on (Step 3), it adds links to the description for the proofset on IPFS, the claim on EAS Scan, and a ProofCheck report. It doesn't choose a species. You add the identification on iNaturalist, where the community can confirm it.

The fields are for searches and software, and the description links are for people. Both point at the same Location Claim and Location Stamp you created in Part 2.

## Part A: Connect Proofmode to iNaturalist

### Step 1: Open iNaturalist Settings

1. Open Proofmode and tap the **Settings** (gear) icon at the top of the main screen.
2. On the Settings grid, tap the **iNaturalist** tile (*Publish observations*).

**Check:** The iNaturalist screen shows **Not connected** and a **Connect iNaturalist** button.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/01_settings_inat_tile.png" title="Click to expand"><img src="/posts/2026-12-21/01_settings_inat_tile.png" alt="Screenshot 01: Proofmode Settings grid with the iNaturalist tile." /></a>
<a href="/posts/2026-12-21/02_inat_not_connected.png" title="Click to expand"><img src="/posts/2026-12-21/02_inat_not_connected.png" alt="Screenshot 02: iNaturalist settings showing Not connected and a Connect iNaturalist button." /></a>
</div>
<figcaption><p>The <strong>iNaturalist</strong> tile on the Settings grid (left), and the iNaturalist screen before you connect (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 2: Sign In and Authorize Proofmode

1. Tap **Connect iNaturalist**. iNaturalist's sign-in page opens in a browser tab.
2. Sign in to iNaturalist if you aren't already signed in.
3. Review the request and tap **Authorize**.
4. Proofmode reopens on its own.

**Check:** The iNaturalist screen shows your iNaturalist username (such as *@seth273*), a **Disconnect** button, and **View My iNaturalist Profile**.

**Why this matters:** You sign in on iNaturalist's own page, so Proofmode never sees your password. iNaturalist gives Proofmode a token that lets it create observations for you, and Proofmode keeps that token in encrypted storage on your phone. Tapping **Disconnect** revokes it.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/03_inat_authorize.png" title="Click to expand"><img src="/posts/2026-12-21/03_inat_authorize.png" alt="Screenshot 03: iNaturalist's authorization page asking to authorize Proofmode." /></a>
<a href="/posts/2026-12-21/04_inat_connected.png" title="Click to expand"><img src="/posts/2026-12-21/04_inat_connected.png" alt="Screenshot 04: iNaturalist settings showing the connected username, a Disconnect button, and View My iNaturalist Profile." /></a>
</div>
<figcaption><p>Authorizing Proofmode on iNaturalist (left), and the iNaturalist screen once connected (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 3: Set Up Observation Notes and Proof Links

1. Under **Observation notes**, type a notes template. This is optional. A survey team might use prompts such as *Habitat*, *Behavior*, and *Count*.
2. Tap **Save Notes**.
3. Leave **Append proof links** on. It is on by default.

**Check:** Leave the screen and come back. Your template is still there. If you try to leave with unsaved text, Proofmode asks whether to discard it.

Proofmode pre-fills your template as the description of every observation it creates, and you fill in the answers on iNaturalist after publishing. Turning off **Append proof links** leaves your notes alone and removes only the links Proofmode adds.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/05_observation_notes.png" title="Click to expand"><img src="/posts/2026-12-21/05_observation_notes.png" alt="Screenshot 05: The Observation notes card with a saved template and Append proof links switched on." /></a>
</div>
<figcaption><p>The <strong>Observation notes</strong> card with a template saved and <strong>Append proof links</strong> on. <em>(Click to expand.)</em></p></figcaption>
</figure>

## Part B: Publish an Observation

### Step 4: Capture with Your Part 2 Setup

1. Take a photo in Proofmode with location sharing on. Give your phone a few seconds outdoors so it has a clean GPS fix.
2. Open the photo from the gallery and tap the **ⓘ** info icon.

**Check:** The details list **CID Manifest**, **On-chain Location Attestation**, and **Filebase Uploads**. If they still read *Attestation in progress…* or *Uploading to Filebase…*, wait for them to finish.

If you publish before those steps finish, Proofmode waits up to two minutes for them before it creates the observation. Any proof still missing after that is recorded as *none*. If you haven't attested a capture yet, use the manual workflow from [Part 2, Step 8](https://easierdata.org/updates/2026/2026-12-14-proofmode-location-attestations-tutorial#step-8-take-full-control-with-the-manual-workflow){target="_blank" rel="noopener"} first.

:::{tip}
iNaturalist publishing supports photos only. Videos can't be published as observations yet.
:::

### Step 5: Create the Observation

1. With the photo open, tap **Share** (the first icon in the bottom bar).
2. On the share screen, tap **Create iNaturalist Observation**.

**Check:** Proofmode shows *"Starting iNaturalist observation create. You'll be notified when it's ready."* You can leave the screen or switch apps. Publishing continues in the background.

If you are signed out, a **Sign in to iNaturalist** dialog appears instead. Tap **Sign in** and repeat Step 2.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/06_share_create_observation.png" title="Click to expand"><img src="/posts/2026-12-21/06_share_create_observation.png" alt="Screenshot 06: The share screen with the Create iNaturalist Observation button." /></a>
<a href="/posts/2026-12-21/07_create_started.png" title="Click to expand"><img src="/posts/2026-12-21/07_create_started.png" alt="Screenshot 07: The share screen showing the Starting iNaturalist observation create message." /></a>
</div>
<figcaption><p>The share screen with the <strong>Create iNaturalist Observation</strong> button (left), and the message Proofmode shows once you tap it (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 6: Track the Upload and Open the Observation

1. When the observation is ready, usually within a few seconds, Proofmode shows *"iNaturalist observation created"* with an **Open** button. Tap **Open**. If you were in another app, the message waits for you to come back to Proofmode.
2. To open it later, open the photo's **ⓘ** details. The **iNaturalist** section reads **Open observation**. While an upload is still running, it reads *Publishing observation…* instead.

**Check:** The observation opens in the iNaturalist app, or in your browser if the app isn't installed. It shows your photo, location, and date, a description with your notes and proof links, and the five proof fields under **Observation Fields**.

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/08_observation_created.png" title="Click to expand"><img src="/posts/2026-12-21/08_observation_created.png" alt="Screenshot 08: The iNaturalist observation created message with an Open button." /></a>
<a href="/posts/2026-12-21/09_details_open_observation.png" title="Click to expand"><img src="/posts/2026-12-21/09_details_open_observation.png" alt="Screenshot 09: The proof details screen with the iNaturalist section reading Open observation." /></a>
</div>
<figcaption><p>The <strong>iNaturalist observation created</strong> message (left), and the <strong>Open observation</strong> row on the details screen (right). <em>(Click to expand.)</em></p></figcaption>
</figure>

<figure class="align-center post-diagram post-screens">
<div class="post-screens-row">
<a href="/posts/2026-12-21/10_observation_in_app.png" title="Click to expand"><img src="/posts/2026-12-21/10_observation_in_app.png" alt="Screenshot 10: The new observation in the iNaturalist app." /></a>
</div>
<figcaption><p>The new observation in the iNaturalist app. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 7: Finish the Observation on iNaturalist

Proofmode handles the proof. The natural history is up to you.

1. Add your identification. The community can then agree or suggest another.
2. Fill in the answers to your notes template in the description.
3. Add annotations such as life stage, sex, and alive or dead, and add the observation to any projects you contribute to. My gull went into the [Gull Watchers](https://www.inaturalist.org/projects/10522){target="_blank" rel="noopener"} project.
4. Set the observation's geoprivacy if the location is sensitive.

:::{admonition} A note on sensitive locations
:class: warning
iNaturalist can obscure an observation's coordinates, and it does so automatically for many threatened species. An on-chain Location Claim is different. It records your exact coordinates on a public ledger, it can't be taken down, and the description links to it. Before you photograph a threatened species, a nest site, or your own home, switch auto-attest to off-chain only or off. If you still want that capture on iNaturalist, upload it from the iNaturalist app and set geoprivacy there before you submit.
:::

### Troubleshooting: Observation Not Created?

- *"No internet connection. Unable to create observation."* Proofmode needs a connection when you tap **Create iNaturalist Observation**. Tap it again once you're back online.
- *"Proof not ready yet. Try again shortly."* Proofmode couldn't read the photo yet. Wait a moment and try again.
- *"Couldn't reach iNaturalist. Try again later."* iNaturalist didn't respond. Your photo and proofs are unaffected.
- *"Publish failed — use Share → Create iNaturalist Observation to retry"* in the ⓘ details. Proofmode retried and gave up. Repeat Step 5.
- *"An iNaturalist observation already exists for this proof."* Each capture becomes one observation. Tap **Open** to see it.
- **Observation no longer exists** dialog. The observation was deleted on iNaturalist. Tap **Create again** to publish a new one.

## Part C: Verify an Observation from iNaturalist

A proof link only matters if someone else can follow it. Here's how anyone looking at an observation, whether an identifier, a project curator, or a researcher pulling data from GBIF, can check it without installing Proofmode. I'll use [an observation I published from Proofmode](https://www.inaturalist.org/observations/421242320){target="_blank" rel="noopener"} as the example.

### Step 8: Read the Proof Fields and Links

1. Open the observation on [inaturalist.org](https://www.inaturalist.org/){target="_blank" rel="noopener"}.
2. Scroll to **Observation Fields** and find **attestation-uid**, **proof-set-cid**, **proof-media-cid**, **proof-media-hash**, and **attestation-network**.
3. In the description, find the **proofset-content**, **proof-media**, and **onchain-attestation** links, plus the ProofCheck link.

**Check:** **attestation-network** names the network the claim was published on, such as *optimism-sepolia*. A field that reads *none* means that proof wasn't available when the observation was created.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-21/11_observation_fields_web.png" title="Click to expand"><img src="/posts/2026-12-21/11_observation_fields_web.png" alt="Screenshot 11: An iNaturalist observation on the web showing the five proof fields under Observation Fields and the proof links in the description." /></a>
<figcaption><p>The proof fields under <strong>Observation Fields</strong> and the proof links in the description. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 9: Check the Location Claim on EAS

1. Click the **onchain-attestation** link in the description. It opens the attestation on the EAS explorer for that network, such as [optimism-sepolia.easscan.org](https://optimism-sepolia.easscan.org/){target="_blank" rel="noopener"}.
2. Check that the attestation's UID matches **attestation-uid**.
3. Under **DECODED DATA**, check that **Recipe_payload** matches **proof-set-cid** and **Media_data** matches **proof-media-cid**.
4. Compare **Location** with the observation's map and **Event_timestamp** with its date. Event_timestamp is a Unix timestamp in seconds, UTC. Paste it into a converter such as [epochconverter.com](https://www.epochconverter.com/){target="_blank" rel="noopener"} and compare it with the observation's time, allowing for your time zone.

**Check:** The CIDs match, the coordinates and time agree with the observation, and **FROM** shows the wallet address that signed the claim.

**Why this matters:** iNaturalist records where the observer says the photo was taken. The Location Claim adds a signed record, from the observer's own wallet, that ties those coordinates and that time to one exact proofset. If anyone swapped the photo or edited the claim, the CIDs or the signature would no longer match.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-21/12_easscan_matching_cids.png" title="Click to expand"><img src="/posts/2026-12-21/12_easscan_matching_cids.png" alt="Screenshot 12: The attestation on EAS Scan with the Recipe_payload and Media_data CIDs highlighted." /></a>
<figcaption><p>The Location Claim on EAS Scan, with the CIDs that match the observation's fields highlighted. <em>(Click to expand.)</em></p></figcaption>
</figure>

### Step 10: Check the Photo on ProofCheck

1. Click the ProofCheck link in the description. It opens [check.proofmode.org](https://check.proofmode.org/){target="_blank" rel="noopener"} with the photo's IPFS link already filled in.
2. Review the report.

**Check:** **SHA256 Hash** matches **proof-media-hash**, and **C2PA Valid** is checked. The **Metadata Summary** shows where, when, and on which device the photo was taken.

To check the full proofset, including the PGP signatures and notary records, follow the **proofset-content** link, download the bundle, and drop it on ProofCheck, as in [Part 2, Step 9C](https://easierdata.org/updates/2026/2026-12-14-proofmode-location-attestations-tutorial#step-9c-verify-the-photo-on-proofcheck){target="_blank" rel="noopener"}.

<figure class="align-center post-diagram">
<a href="/posts/2026-12-21/13_proofcheck_hash.png" title="Click to expand"><img src="/posts/2026-12-21/13_proofcheck_hash.png" alt="Screenshot 13: The ProofCheck report for the photo, with a SHA256 Hash that matches the observation's proof-media-hash field." /></a>
<figcaption><p>ProofCheck's report, with the <strong>SHA256 Hash</strong> that matches <strong>proof-media-hash</strong>. <em>(Click to expand.)</em></p></figcaption>
</figure>

## What You Just Accomplished

You turned a single Proofmode capture into an iNaturalist observation that carries its own evidence. The observation holds the attestation UID, the proofset and photo CIDs, the photo's hash, and the network, in fields any app can read. Anyone who opens it, from a fellow naturalist to a researcher working from GBIF data, can follow those values to a signed Location Claim on EAS and a ProofCheck report, and see who vouched for the place and time and that neither the claim nor the photo has changed since.

## How I Built It

Reading through iNaturalist's API is what convinced me the integration was worth building. Underneath, an observation is a location, a date, a description, photos, and any observation fields attached to it, and Proofmode already has what it needs for each of those by the time a capture finishes. Thanks to the groundwork from Parts 1 and 2, the CID manifest, the signed Location Claim, and the Filebase upload already sit as small files next to the photo before you ever tap **Create iNaturalist Observation**. Most of the work was mapping those files onto iNaturalist's API, and the same files would make the next integration just as straightforward.

Building it came down to five pieces.

- **API access.** iNaturalist only lets approved app owners register applications that people sign in to, so I [applied to become one](https://www.inaturalist.org/oauth/app_owner_application){target="_blank" rel="noopener"}, then registered Proofmode so anyone can sign in with their own iNaturalist account.
- **A handful of endpoints.** Sign-in uses iNaturalist's OAuth authorize and token endpoints, then `users/api_token` to get the token the API accepts, and `users/me` to show who's signed in. Publishing needs only two calls, one to `/v1/observations` to create the observation with its coordinates, date, notes, and proof fields, and one to `/v1/observation_photos` to attach the photo.
- **A settings screen.** An iNaturalist screen in Proofmode's settings handles signing in and out, the notes template, and the **Append proof links** switch.
- **A share action.** A **Create iNaturalist Observation** button in the share menu sends the photo and its proofs to iNaturalist.
- **A proof details row.** An iNaturalist row on the photo's proof details screen tracks the upload, and its **Open observation** button opens the observation in the iNaturalist app, or in the browser if the app isn't installed.

### Keeping the Proof When iNaturalist Strips It

Uploading a photo to iNaturalist comes with a catch. The photo is re-encoded on the way in, which strips most of its metadata, including the C2PA manifest, and iNaturalist doesn't keep the original file. You can see it with the gull. The copy iNaturalist serves as its original is 1536 by 2048 pixels, with no EXIF data, no GPS coordinates, and no C2PA manifest. Everything a verifier would need is gone, and with it the trust link back to the capture. Believe it or not, this is standard practice. iNaturalist and many platforms like it do the same, and it's what happens to most media once it's uploaded.

I knew that going in, which is why the integration leans on iNaturalist's [observation fields](https://www.inaturalist.org/observation_fields){target="_blank" rel="noopener"}. They let me attach what the upload strips away to the observation itself, and this is where the Location Protocol design really shines. By the time you publish, Proofmode has already uploaded the original photo to IPFS through Filebase and created an on-chain Location Claim for it. Proofmode writes the attestation UID and the CIDs of the photo and its proofset into observation fields I created, which hard-links the observation to the on-chain attestation.

Putting the proof links in the description alone would have been simpler, but descriptions are free text that software can't reliably parse. Observation fields are structured, so iNaturalist's own API can search by them. [One request](https://api.inaturalist.org/v1/observations?field:attestation-uid=){target="_blank" rel="noopener"} for observations with an **attestation-uid** returns every observation published with these proofs, whether it came from Proofmode or from any other app that fills in the same five fields. A researcher can pull that set, check each claim on EAS, and keep only the records that hold up. At the time of writing, 25 observations carry them.

To verify one of these observations, look up its attestation UID on [EAS Scan](https://sepolia.easscan.org/){target="_blank" rel="noopener"} for the network named in its **attestation-network** field. Better yet, use [geo-index](https://indexer.decentralizedgeo.org/docs/){target="_blank" rel="noopener"}, an OGC-conformant REST API that indexes location attestations across multiple blockchains, and query by the UID without needing to know which network it's on. Here's the [location attestation](https://indexer.decentralizedgeo.org/v1/record/0xee0f90f43d804f8a381fa8446c201f96dcd3fe6a5e71287573889235e80f0f4f){target="_blank" rel="noopener"} for the gull from the start of this post. Its **media_data** field holds the photo's CID, and pasting that into [ProofCheck](https://check.proofmode.org/#bafybeigketx6saujqxycb3tyb7akoeij7bs2zqatnfmpdn4rjekhmyus74){target="_blank" rel="noopener"} verifies the source image the observation was made from.

## Evidence That Travels With the Observation

Biodiversity science runs on observations from people who will never meet the researchers who use them. That works because a community of identifiers checks each record, but their checks stop at the image, and generated and edited media make the image the easiest part to fake.

An observation published from Proofmode carries more than its image. Its fields point to a signed record of where and when the photo was taken and to a fingerprint of the original capture, and those survive the re-encoding that strips the photo's own metadata. An identifier can check them before agreeing on a species, and a researcher can check them long after the record reaches GBIF, without relying on the image alone.

Not every observation needs that level of proof. The ones that do—like state firsts and species far outside their known range, as North Carolina's infamous "[Swallowgate](https://www.reddit.com/r/HobbyDrama/comments/cokhgd/twitching_swallowgate/){target="_blank" rel="noopener"}" scandal showed—are where a mistake costs science the most. In [*The Creatures Born From Code*](https://particle.scitech.org.au/science-society/the-creatures-born-from-code/){target="_blank" rel="noopener"}, *Particle* reports on a mantis specialist with more than 26,000 identifications on iNaturalist who has flagged AI-generated mantises twice in six months, and on a rare willow tit in northeast Scotland whose deformed feet and beak gave it away. Alexander Lees warns that claiming a discovery with a fake would be easy, and points to image authentication and metadata checks as part of the answer. For now, the main defense is an expert who happens to notice.

Proofmode moves that check to the moment of capture. The C2PA manifest records the photo's capture provenance as it's taken, the content hash fixes its integrity, and the signed Location Claim records where and when the observer says it was taken, in a form nobody can quietly change later. None of it depends on how convincing the image looks or on who happens to review it. Making that evidence a couple of taps away lets observers back up exactly the records that matter most. Every observation published this way carries its evidence from the moment it's posted. Once the community confirms it and it reaches GBIF, a scientist can trace its place, time, and image back to the original capture, instead of relying on the photo alone.

In the next post, I'll be discussing the indexer service that I built to make Location Claims discoverable across multiple blockchain networks.
