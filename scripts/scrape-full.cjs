#!/usr/bin/env node
/**
 * Agentia Tools - Futurepedia Full Scraper
 * 
 * Uses sitemap to discover ALL tools and scrapes them in batches
 * - Fetches sitemap.xml for complete tool list
 * - Processes 20 tools per session (to avoid rate limiting)
 * - Saves progress to resume after interruptions
 * - Downloads logos locally
 * - All anti-banning measures from v3
 * 
 * Usage:
 *   node scrape-full.cjs                    # Interactive: choose batch
 *   node scrape-full.cjs --batch 3         # Run batch 3 only (20 tools)
 *   node scrape-full.cjs --all               # Run all batches sequentially
 *   node scrape-full.cjs --status            # Show progress status
 */

const { chromium } = require('playwright');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// === CONFIGURATION ===
const args = process.argv.slice(2);
let targetBatch = null;
let runAll = false;
let showStatus = false;
let scrapeLogos = true;
let logosDir = './public/logos';
let outputBase = '/tmp/futurepedia-full';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--batch' && args[i + 1]) targetBatch = parseInt(args[++i]);
  if (args[i] === '--all') runAll = true;
  if (args[i] === '--status') showStatus = true;
  if (args[i] === '--no-logos') scrapeLogos = false;
  if (args[i] === '--logos-dir' && args[i + 1]) logosDir = args[++i];
  if (args[i] === '--output' && args[i + 1]) outputBase = args[++i];
}

const BATCH_SIZE = 20;
const BATCHES_FILE = '/tmp/futurepedia-batches.json';
const PROGRESS_FILE = '/tmp/futurepedia-progress.json';
const SITEMAP_URL = 'https://www.futurepedia.io/sitemap_tools.xml';
const SITEMAP_CACHE = '/tmp/futurepedia-sitemap.xml';

// User-Agent rotation
const USER_AGENTS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0'
];

const KNOWN_OFFICIAL_URLS = {
  // From batch 1
  'gencraft': 'https://gencraft.ai',
  'looq-ai': 'https://looq.ai',
  'vexub': 'https://vexub.com',
  'hostinger-reach': 'https://www.hostinger.com/ai-reach',
  'teal-resume-builder': 'https://tealresume.com',
  'trade-ideas': 'https://tradeideas.com',
  'drafthorse-ai': 'https://drafthorse.ai',
  'replika': 'https://replika.com',
  'ai-text-humanizer': 'https://aitexthumanizer.com',
  'ai-prompt-library': 'https://aipromptlibrary.com',
  'angry-email-translator': 'https://angryemailtranslator.com',
  'eightfold': 'https://eightfold.ai',
  'ebsynth': 'https://ebsynth.com',
  'shopify': 'https://shopify.com',
  'arya-ai': 'https://arya.ai',
  'xano': 'https://xano.com',
  'lumana': 'https://lumana.ai',
  'mimicpc': 'https://mimicpc.com',
  'sapien': 'https://sapien.ai',
  'ella': 'https://ella.novella.io',
  // From batch 2
  'intellemo': 'https://intellemo.com',
  'storycraft': 'https://storycraft.ai',
  'ace-studio': 'https://acestudio.ai',
  'rowspeak': 'https://rowspeak.com',
  'buildpad': 'https://buildpad.ai',
  'flowstep': 'https://flowstep.com',
  'gpt-engineer': 'https://gptengineer.app',
  'hubspot-aeo': 'https://hubspot.com',
  'code-genius': 'https://codegenius.ai',
  'kustomer': 'https://kustomer.com',
  'quizlet': 'https://quizlet.com',
  'instories': 'https://instories.app',
  'final-touch': 'https://thetouch.xyz',
  'artigen-pro-ai': 'https://artigen.ai',
  'book-ai-writer': 'https://bookaiwriter.com',
  // From batch 3
  'phototag-ai': 'https://phototag.ai',
  'lucidpic': 'https://lucidpic.com',
  'beedone': 'https://beedone.app',
  'redactable': 'https://redactable.com',
  'huntr': 'https://huntr.ai',
  'gajix': 'https://gajix.com',
  'bagoodex': 'https://bagoodex.com',
  'trint': 'https://trint.com',
  'tripplanner-ai': 'https://tripplanner.ai',
  'freshchat': 'https://freshworks.com',
  'fimo': 'https://fimo.app',
  'dubs': 'https://dubs.ai',
  'marsai': 'https://marsx.dev',
  'thumbly': 'https://thumbly.io',
  // From batch 4
  'photofolio': 'https://photofolio.io',
  'ai-flashcard-maker-by-coursebox': 'https://coursebox.ai',
  'x-design': 'https://x-design.ai',
  'runware': 'https://runware.ai',
  'mumble-note': 'https://mumblenote.com',
  'vance-video-ai': 'https://vanceai.com',
  'activecampaign-ai': 'https://activecampaign.com',
  'smartstudi-sidebar': 'https://smartstudio.app',
  'dreamina': 'https://dreamina.ai',
  'animoto': 'https://animoto.com',
  'pthai': 'https://pth.ai',
  'slazzer': 'https://slazzer.com',
  'mindy': 'https://mindy.com',
  'marketing-strategy-generator': 'https://marketingstrategy.ai',
  // From batch 5
  'mnml-ai': 'https://mnml.ai',
  'tektonic-ai': 'https://tektonic.ai',
  'conch-video': 'https://conch.ai',
  'floutwork': 'https://floutwork.com',
  'scribble-diffusion': 'https://scribblediffusion.com',
  'happycapy': 'https://happycapy.com',
  'andi': 'https://andi.ai',
  'customgpt': 'https://customgpt.ai',
  'stable-audio': 'https://stableaudio.com',
  'pantera-deals': 'https://panteradeals.com',
  'housecanary': 'https://housecanary.com',
  'recruit-crm': 'https://recruitcrm.io',
  'carpl-ai': 'https://carpl.ai',
  'findable': 'https://findable.ai',
  // From batch 6
  'personalai': 'https://personalai.ai',
  'freed': 'https://freed.ai',
  'castmagic': 'https://castmagic.io',
  'meshcapade': 'https://meshcapade.com',
  'nxn-labs': 'https://nxn.engineering',
  'loom': 'https://loom.com',
  'paperbrain': 'https://paperbrain.com',
  'atoms': 'https://atoms.as',
  'gita-gpt': 'https://gitagpt.ai',
  'taxgpt': 'https://taxgpt.io',
  'vectorize': 'https://vectorize.ai',
  'civils-ai': 'https://civils.ai',
  'talefy': 'https://talefy.com',
  'numeric': 'https://numeric.io',
  'hypotenuse-ai': 'https://hypotenuse.ai',
  // From batch 7
  'miri': 'https://miri.ai',
  'solvely': 'https://solvely.ai',
  'luma-ai': 'https://lumalabs.com',
  'stable-horde': 'https://stablehorde.net',
  'ai-first': 'https://aifirst.ai',
  'aidoc': 'https://aidoc.com',
  'videoideas-ai': 'https://videoideas.ai',
  'hubspot': 'https://hubspot.com',
  'promptperfect': 'https://promptperfect.jina.ai',
  'visual-translate': 'https://visualtranslate.com',
  'sightsai': 'https://sightsai.com',
  'eleos-health': 'https://eleos.health',
  'beebee': 'https://beebee.io',
  'free-ai-resume-generator': 'https://freearesumemaker.ai',
  // From batch 8
  'loora': 'https://loora.ai',
  'ovren': 'https://ovren.com',
  'mymemo-ai': 'https://mymemo.ai',
  'camb-ai': 'https://camb.ai',
  'dr-fone': 'https://drfone.com',
  'manus': 'https://manus.im',
  'vectorshift': 'https://vectorshift.com',
  'otio-ai': 'https://otio.ai',
  'agentx': 'https://agentx.ai',
  'ipicai': 'https://ipicai.com',
  'outread': 'https://outread.com',
  'looka': 'https://looka.com',
  'powder': 'https://powder.io',
  'together-ai': 'https://together.ai',
  'eskilled-ai-course-creator': 'https://eskilled.com',
  // From batch 9
  'gobii': 'https://gobii.io',
  'hailo': 'https://hailo.ai',
  'noteithub': 'https://noteithub.com',
  'kea': 'https://kea.ai',
  'wolframalpha': 'https://wolframalpha.com',
  'ideogram': 'https://ideogram.ai',
  'logoai': 'https://logoai.com',
  'jinna-ai': 'https://jinna.ai',
  'layer-ai': 'https://layer.ai',
  'wisedocs': 'https://wisedocs.ai',
  'marketalerts-ai': 'https://marketalerts.ai',
  'leya-ai': 'https://leya.ai',
  'nabla': 'https://nabla.ai',
  '1forall': 'https://1forall.ai',
  'pfpmaker': 'https://pfpmaker.com',
  // From batch 10
  'thunderbit': 'https://thunderbit.com',
  'brandblast': 'https://brandblast.ai',
  'qoves': 'https://qoves.com',
  'endel': 'https://endel.io',
  'pika': 'https://pika.art',
  'coinfeeds': 'https://coinfeeds.io',
  'mymind': 'https://mymind.com',
  'mindra': 'https://mindra.io',
  'call-annie': 'https://callannie.app',
  'ambient': 'https://ambientmusic.app',
  'xeditai': 'https://xedit.ai',
  'velona': 'https://velona.ai',
  'guardrail-technologies': 'https://guardrail.tech',
  'dream-interpreter': 'https://dreaminterpreter.ai',
  'thinkdiffusion': 'https://thinkdiffusion.ai',
  // From batch 11
  'aidelly': 'https://aidelly.com',
  'akkio': 'https://akkio.com',
  'wix-logo-maker': 'https://www.wix.com/logo-maker',
  'gpt-for-sheets': 'https://gptforsheets.com',
  'azara': 'https://azara.ai',
  'mindsera': 'https://mindsera.com',
  'quilter': 'https://quilter.com',
  'abridge': 'https://abridge.ai',
  'casablanca': 'https://casablanca.ai',
  'get3d-nvidia': 'https://developer.nvidia.com/get3d',
  'watchnow-ai': 'https://watchnow.ai',
  'storyd': 'https://storyd.ai',
  'slashit-app': 'https://slashit.app',
  'alpine': 'https://alpineai.app',
  'lutra-ai': 'https://lutra.ai',
  // From batch 12
  'artbreeder': 'https://artbreeder.com',
  'noisee-ai': 'https://noisee.ai',
  'caffeine': 'https://caffeine.ai',
  'ceartas-dmca': 'https://ceartas.com',
  'whoop': 'https://whoop.com',
  'wegic': 'https://wegic.ai',
  'muze-ai': 'https://muze.ai',
  'hostinger-horizons': 'https://hostinger.com',
  'ordinary-people-prompts': 'https://ordinarypeopleprompts.com',
  'x-pilot-ai': 'https://xpilot.ai',
  'shipixen': 'https://shipixen.com',
  'chat-prompt-genius': 'https://chatpromptgenius.com',
  'wellsaid': 'https://wellsaid.com',
  'floqer': 'https://floqer.io',
  // From batch 13
  'luminance': 'https://luminance.com',
  'unriddle': 'https://unriddle.ai',
  'publicai': 'https://publicai.com',
  'falcon-llm': 'https://falconllm.tii.ae',
  'gigasheet': 'https://gigasheet.com',
  'adobe-photoshop': 'https://adobe.com/photoshop',
  'datasnipper': 'https://datasnipper.com',
  'magicphotos': 'https://magicphotos.app',
  'jitera': 'https://jitera.com',
  'zoer': 'https://zoer.ai',
  'harmonai': 'https://harmonai.org',
  'systran': 'https://systran.io',
  'monica': 'https://monica.im',
  'studyx': 'https://studyx.ai',
  'ask-layla': 'https://asklayla.com',
  // From batch 14
  'jace': 'https://jace.ai',
  'writecream': 'https://writecream.com',
  'durable-ai': 'https://durable.ai',
  'magnific-ai-voice-generator': 'https://magnific.ai',
  'air': 'https://air.ai',
  'murmurcast': 'https://murmurcast.com',
  'giftpack': 'https://giftpack.ai',
  'seowritex': 'https://seowritex.com',
  'parspec': 'https://parspec.com',
  'stable-diffusion': 'https://stability.ai',
  'text2sql': 'https://text2sql.io',
  'postsam': 'https://postsam.io',
  'tennr': 'https://tennr.com',
  'liberate': 'https://liberate.ai',
  // From batch 15
  'rodin': 'https://rodin.com',
  'immersity-ai': 'https://immersity.ai',
  'spiritt': 'https://spiritt.com',
  'bardeen-ai': 'https://bardeen.ai',
  'ambience': 'https://ambience.ai',
  'evalyze': 'https://evalyze.com',
  'originalityai': 'https://originality.ai',
  'vidmage': 'https://vidmage.com',
  'brandwell': 'https://brandwell.io',
  'couplework': 'https://couplework.com',
  'stagehq-ai': 'https://stagehq.io',
  'thumbnailai': 'https://thumbnailai.com',
  'tobira': 'https://tobira.io',
  'swapp': 'https://swapp.ai',
  'creatify': 'https://creatify.ai',
  // From batch 16
  'leni': 'https://leni.ai',
  'powtoon': 'https://powtoon.com',
  'applaime': 'https://applaime.com',
  'offrs': 'https://offrs.com',
  'vmake': 'https://vmake.ai',
  'fliz': 'https://fliz.io',
  'zapt': 'https://zapt.ai',
  'insightbase': 'https://insightbase.app',
  'playcode': 'https://playcode.io',
  'casper-ai': 'https://casper.ai',
  'frase': 'https://frase.io',
  'heidi': 'https://heidi.ai',
  'heymilo': 'https://heymilo.ai',
  'topview-ai': 'https://topview.ai',
  'tradeos-ai': 'https://tradeos.ai',
  // From batch 17
  'painnt': 'https://painnt.com',
  'goals': 'https://goals.com',
  'donely': 'https://donely.com',
  'lambda': 'https://lambda.com',
  'conversica': 'https://conversica.com',
  'amazon-sage-maker': 'https://aws.amazon.com/sagemaker',
  'wondershare-virbo': 'https://virbo.wondershare.com',
  'chatcomparison-ai': 'https://chatcomparison.ai',
  'overchat-ai': 'https://overchat.ai',
  'voiceappear': 'https://voiceappear.com',
  'moderne': 'https://moderne.com',
  'gobblecube': 'https://gobblecube.com',
  'amira-learning': 'https://amira.com',
  'seozilla': 'https://seozilla.com',
  // From batch 18
  'brandwatch': 'https://brandwatch.com',
  'talkpal': 'https://talkpal.ai',
  'veesual': 'https://veesual.com',
  'ifoto': 'https://ifoto.app',
  'paxton-ai': 'https://paxton.ai',
  'momen': 'https://momen.com',
  'intrascope': 'https://intrascope.io',
  'mindverse': 'https://mindverse.com',
  'zenity': 'https://zenity.io',
  'typli-ai': 'https://typli.ai',
  'ai-studios': 'https://ai-studios.com',
  'poptask': 'https://poptask.com',
  'mixus': 'https://mixus.io',
  'evenup-law': 'https://evenup.com',
  // From batch 19
  'finden': 'https://finden.ai',
  'agentgpt': 'https://agentgpt.io',
  'domoai': 'https://domoai.app',
  'procurement-sciences-ai': 'https://procurement-sciences.ai',
  'creatify-ai-product-video-generator': 'https://creatify.ai',
  'wuri': 'https://wuri.ai',
  'sheetai-app': 'https://sheetai.app',
  'superhuman': 'https://superhuman.com',
  'apriora': 'https://apriora.ai',
  'lakera': 'https://lakera.ai',
  'qusoai': 'https://quso.ai',
  'trace': 'https://trace.app',
  'creative-reality-studio-d-id': 'https://studio.d-id.com',
  'autodesk-forma': 'https://autodesk.com/forma',
  // From batch 20
  'verdent': 'https://verdent.io',
  'prophet-security': 'https://prophetsecurity.ai',
  'transcriptik': 'https://transcriptik.com',
  'airmusic': 'https://airmusic.io',
  'splutter-ai': 'https://splutter.ai',
  'brief-my-meeting': 'https://briefmymet.me',
  'patlytics': 'https://patlytics.com',
  'bible-chat': 'https://biblechat.com',
  'nanonets-resume-builder': 'https://nanonets.com',
  'fakeyou': 'https://fakeyou.com',
  'cometapi': 'https://cometapi.com',
  'skoot': 'https://skoot.com',
  'super-ai': 'https://super.ai',
  'postly': 'https://postly.ai',
  'pine-ai': 'https://pine.ai',
  '2-b-ai': 'https://2-b.ai',
  'resleeve': 'https://resleeve.ai',
  'promptdriveai': 'https://promptdrive.ai',
  'weryai': 'https://weryai.com',
  'wonder-studio': 'https://wonderstudio.com',
  // From batch 21
  'altindex': 'https://altindex.com',
  'gptconsole': 'https://gptconsole.ai',
  'ai-data-sidekick': 'https://airops.com',
  'topaz-video-ai': 'https://topazlabs.com/video-ai',
  'lumen5': 'https://lumen5.com',
  'headshot-generator-io': 'https://headshotgenerator.io',
  'getimgai': 'https://getimg.ai',
  'picsart': 'https://picsart.com',
  'postsyncer': 'https://postsyncer.com',
  'boost-space': 'https://boost.space',
  'airbrush': 'https://airbrush.com',
  'ivo': 'https://ivo.ai',
  'rows-ai': 'https://rows.ai',
  'coursebox': 'https://coursebox.ai',
  // From batch 22
  'chefgpt': 'https://chefgpt.com',
  'shuffll': 'https://shuffll.com',
  'videogen': 'https://videogen.io',
  'photomyne': 'https://photomyne.com',
  'solid': 'https://solid.com',
  'mindos': 'https://mindos.ai',
  'iplan-ai': 'https://iplan.ai',
  'devaito': 'https://devaito.com',
  'fileai': 'https://fileai.com',
  'finch-3d': 'https://finch3d.com',
  'bluedot': 'https://bluedot.us',
  'beatwave': 'https://beatwave.io',
  'bridgewise': 'https://bridgewise.ai',
  'promptcompose': 'https://promptcompose.ai',
  'aijobs-ai': 'https://aijobs.ai',
  // From batch 23
  'copilot-for-microsoft-365': 'https://copilot.microsoft.com',
  'eskritor': 'https://eskritor.com',
  'izotope-rx': 'https://izotope.com/rx',
  'chorus': 'https://chorus.ai',
  'superagi': 'https://superagi.com',
  'fliki': 'https://fliki.ai',
  'vyro-ai': 'https://vyro.ai',
  'riffusion': 'https://riffusion.com',
  'krispcall': 'https://krispcall.com',
  'vmeg': 'https://vmeg.com',
  'ai-hub': 'https://picsart.com',
  'cutout-pro': 'https://cutout.pro',
  'docus': 'https://docus.io',
  'google-cloud-vision-ai': 'https://cloud.google.com/vision',
  // From batch 24
  'writingmate': 'https://writingmate.ai',
  'amazon-translate': 'https://aws.amazon.com/translate',
  'glean': 'https://glean.com',
  'humanize-ai-pro': 'https://humanizeaipro.com',
  'anakinai': 'https://anakin.ai',
  'pi': 'https://pi.ai',
  'rightjoin': 'https://rightjoin.ai',
  'insmind': 'https://insmind.com',
  'scholarcy': 'https://scholarcy.com',
  'juno-research': 'https://juno.ai',
  'microsoft-bing': 'https://bing.com',
  'anijam-ai': 'https://anijam.ai',
  'comment-generator': 'https://commentgenerator.com',
  'gling': 'https://gling.ai',
  // From batch 25
  'replicate': 'https://replicate.com',
  'google-translate': 'https://translate.google.com',
  'dealsizeai': 'https://dealsize.ai',
  'ludo': 'https://ludo.ai',
  'canva': 'https://canva.com',
  'picma-studio': 'https://picma.com',
  'aithor': 'https://aithor.com',
  'vsub': 'https://vsub.com',
  'socratic-by-google': 'https://socratic.org',
  'alphaai-capital': 'https://alphaai.capital',
  'lumiere-3d': 'https://lumiere3d.com',
  'nanaimage': 'https://nanaimage.com',
  'chromox': 'https://chromox.com',
  'tines': 'https://tines.com',
  'myessaywriter-ai': 'https://myessaywriter.ai',
  // From batch 26
  'thumbnailcreator-com': 'https://thumbnailcreator.com',
  'topaz-labs': 'https://topazlabs.com',
  'pollinations': 'https://pollinations.ai',
  'spellbook': 'https://spellbook.legal',
  'elephant': 'https://elephant.ai',
  'videoleap': 'https://videoleap.com',
  'axion-ray': 'https://axionray.com',
  'simcam': 'https://simcam.com',
  'pplegpt': 'https://pplegpt.com',
  'ghost': 'https://ghost.org',
  'penelope-ai': 'https://penelope.ai',
  'suno': 'https://suno.ai',
  'komo-search': 'https://komo.ai',
  'taskade': 'https://taskade.com',
  'niomake': 'https://niomake.com',
  // From batch 27
  'mindflow': 'https://mindflow.io',
  'happyrobot': 'https://happyrobot.xyz',
  'kaiberai': 'https://kaiber.ai',
  'grammarly': 'https://grammarly.com',
  'proposal-genie': 'https://proposalgenie.ai',
  'cleanuppictures': 'https://cleanup.pictures',
  'vidnoz': 'https://vidnoz.com',
  'trickle': 'https://trickle.app',
  'casetext': 'https://casetext.com',
  'google-earth-studio': 'https://earth.google.com/studio',
  'nexa-sdk': 'https://nexasdk.com',
  'jasper': 'https://jasper.ai',
  'microsoft-translator': 'https://translator.microsoft.com',
  'voctiv': 'https://voctiv.com',
  // From batch 28
  'tenorshare-ai': 'https://tenorshare.com',
  'youware': 'https://youware.com',
  'molypix-ai': 'https://molypix.com',
  'quick-creator': 'https://quickcreator.io',
  'public-prompts': 'https://publicprompts.org',
  'questie-ai': 'https://questie.ai',
  'descript': 'https://descript.com',
  'alphastream': 'https://alphastream.io',
  'ninjachat-ai': 'https://ninjachat.ai',
  'autodraft': 'https://autodraft.io',
  'align-ai': 'https://alignai.ai',
  'strikezone': 'https://strikezone.ai',
  'renamer-ai': 'https://renamer.ai',
  'booke-ai': 'https://booke.ai',
  // From batch 29
  'inner-ai': 'https://inner-ai.com',
  'sully-ai': 'https://sullyai.com',
  'cron-ai': 'https://cron.ai',
  'writehuman': 'https://writehuman.ai',
  'one-photo-raw': 'https://on1.com/photo-raw',
  'moonshot-ai': 'https://moonshot.ai',
  'goenhance-ai': 'https://goenhance.ai',
  'respan': 'https://respan.com',
  'dezgo': 'https://dezgo.com',
  'finster-ai': 'https://finster.ai',
  'freebeat': 'https://freebeat.io',
  '10web': 'https://10web.io',
  'kanwas': 'https://kanwas.com',
  'gumloop': 'https://gumloop.com',
  'catdoes': 'https://catdoes.com',
  // From batch 30
  'sibyl-ai': 'https://sibyl.ai',
  'dispute-panda': 'https://disputepanda.com',
  'vapi': 'https://vapi.ai',
  'gomarble': 'https://gomarble.com',
  'your-next-store': 'https://yournextstore.com',
  'imagine-dev': 'https://imagine.com',
  'visenze': 'https://visenze.com',
  'moksa-ai': 'https://moksa.ai',
  'llmstack': 'https://llmstack.ai',
  'deduction': 'https://deduction.ai',
  'arzule': 'https://arzule.com',
  'kits-ai': 'https://kits.ai',
  'gptbots': 'https://gptbots.ai',
  'transcriptlol': 'https://transcript.lol',
  'ai-photo-filter': 'https://aiphoto.ai',
  // From batch 31
  'recall': 'https://recall.ai',
  'dzine-ai': 'https://dzine.ai',
  'vimerse-studio': 'https://vimerse.com',
  'genspark-ai': 'https://genspark.ai',
  'roomgpt': 'https://roomgpt.com',
  'detectgpt': 'https://detectgpt.com',
  'rendernet': 'https://rendernet.ai',
  'eesel-ai': 'https://eesel.ai',
  'gptexcel': 'https://gptexcel.net',
  'excel-formula-bot': 'https://excelformulabot.com',
  'magic-school-ai': 'https://magicschool.ai',
  'wpturbo': 'https://wpturbo.dev',
  'promptsignal': 'https://promptsignal.com',
  'e2b': 'https://e2b.dev',
  'echowin': 'https://echowin.app',
  // From batch 32
  'thoughtful-ai': 'https://thoughtfulai.com',
  'lore': 'https://lore.com',
  'rad-ai': 'https://radai.com',
  'resoomer': 'https://resoomer.com',
  'aicut': 'https://aicut.ai',
  'caseguard-studio': 'https://caseguard.com',
  'synthesys-studio': 'https://synthesys.io',
  'spiritme': 'https://spiritme.com',
  'tarotap': 'https://tarotap.com',
  'reimagine-home': 'https://reimaginehome.com',
  'simplified': 'https://simplified.com',
  'promptomania': 'https://promptomania.com',
  'augment-code': 'https://augmentcode.com',
  'ai-quiz-generator': 'https://coursebox.ai',
  // From batch 33
  'mental-models-ai': 'https://mentalmodels.ai',
  'zapier': 'https://zapier.com',
  'mulerun': 'https://mulerun.ai',
  'lorka-ai': 'https://lorka.ai',
  'synthesia': 'https://synthesia.io',
  'zenai': 'https://zenai.com',
  'flot-ai': 'https://flot.ai',
  'virtual-house-flip': 'https://virtualhouseflip.com',
  'immersive-translate': 'https://immersivetranslate.com',
  'dola': 'https://dola.ai',
  'runway': 'https://runwayml.com',
  'uberduck': 'https://uberduck.ai',
  'pizi': 'https://pizi.ai',
  'uptrendsai': 'https://uptrends.ai',
  // From batch 34
  'ai-credit-repair': 'https://aicreditrepair.ai',
  'doctrina-ai': 'https://doctrina.ai',
  'cureskin': 'https://cureskin.com',
  'qualgent': 'https://qualgent.ai',
  'thoughtly': 'https://thoughtly.ai',
  'video-candy': 'https://videocandy.com',
  'sync': 'https://sync.com',
  'studyable': 'https://studyable.com',
  'seeker': 'https://seeker.ai',
  'gamma': 'https://gamma.app',
  'tambo-ai': 'https://tambo.ai',
  'rogo': 'https://rogo.ai',
  'jimdo': 'https://jimdo.com',
  'unreal-speech': 'https://unrealspeech.com',
  'moda': 'https://moda.ai',
  // From batch 35
  'joggai': 'https://joggai.com',
  'trading-literacy': 'https://tradingliteracy.com',
  'siteexplainer': 'https://siteexplainer.com',
  'hiclip': 'https://hiclip.com',
  'voila': 'https://voila.ai',
  'aiease': 'https://aiease.ai',
  'robopost-ai': 'https://robopost.ai',
  'openclaw': 'https://openclaw.com',
  'audioshake': 'https://audioshake.com',
  'timeos': 'https://timeos.ai',
  'adaptive-insights': 'https://adaptive.com',
  'toqan': 'https://toqan.io',
  'google-ai-studio': 'https://aistudio.google.com',
  'gong': 'https://gong.io',
  'vocal-remover': 'https://vocalremover.org',
  // From batch 36
  'mixo': 'https://mixo.io',
  'vidiofy': 'https://vidiofy.com',
  'rose-ai': 'https://roseai.com',
  'hippocratic-ai': 'https://hippocratic.ai',
  'turboscribe': 'https://turboscribe.ai',
  'logofast': 'https://logofast.com',
  'normain': 'https://normain.com',
  'genmo-ai': 'https://genmo.ai',
  'stability': 'https://stability.ai',
  'integrity': 'https://integrity.com',
  'udio': 'https://udio.com',
  'insight7': 'https://insight7.io',
  'talo': 'https://talo.ai',
  'video-magic': 'https://videomagic.com',
  'sema4-ai': 'https://sema4.ai',
  // From batch 37
  'gojiberry-ai': 'https://gojiberry.ai',
  'moosend': 'https://moosend.com',
  'sourcetable': 'https://sourcetable.com',
  'guidde': 'https://guidde.com',
  'navina': 'https://navina.com',
  'snapdress': 'https://snapdress.com',
  'vimeo-ai': 'https://vimeo.com',
  'heygen': 'https://heygen.com',
  'seo-gpt': 'https://seogpt.com',
  'ai-app-generator': 'https://aiappgenerator.com',
  'timelaps': 'https://timelaps.com',
  'cades': 'https://cades.com',
  'soroco': 'https://soroco.com',
  'imean-ai': 'https://imean.ai',
  'adobe-premiere-pro': 'https://adobe.com/premiere',
  // From batch 38
  'julius': 'https://julius.ai',
  'friends-and-fables': 'https://friendsandfables.com',
  'otter-ai': 'https://otter.ai',
  'superapp': 'https://superapp.com',
  'flux1': 'https://flux1.ai',
  'rapport': 'https://rapport.ai',
  'hostinger': 'https://hostinger.com',
  'esai': 'https://es.ai',
  'transkriptor': 'https://transkriptor.com',
  'justcopy-ai': 'https://justcopy.ai',
  'invideo': 'https://invideo.io',
  'zarla': 'https://zarla.com',
  'noah': 'https://noah.com',
  'gen-2-by-runway': 'https://runwayml.com/gen2',
  // From batch 39
  'dreamlux': 'https://dreamlux.com',
  'trello': 'https://trello.com',
  'suno-ai-bark': 'https://suno.ai',
  'crypto-co-pilot': 'https://cryptocopilot.io',
  'swapfans': 'https://swapfans.com',
  'giglish': 'https://giglish.com',
  'protectai': 'https://protectai.com',
  'upsynth': 'https://upsynth.com',
  'kira-systems': 'https://kirasystems.com',
  'numra': 'https://numra.ai',
  'microsoft-copilot': 'https://copilot.microsoft.com',
  'seo-juice': 'https://sejuice.com',
  'qashboard': 'https://qashboard.com',
  'rehearsenow': 'https://rehearsenow.com',
  // From batch 40
  'sketch2app': 'https://sketch2app.com',
  'danelfin': 'https://danelfin.com',
  'assemblio': 'https://assemblio.com',
  'dreamgift': 'https://dreamgift.com',
  'profile-picture-ai': 'https://profilepicture.ai',
  'hiddenlayer': 'https://hiddenlayer.com',
  'magnific-ai': 'https://magnific.ai',
  'audioread': 'https://audioread.com',
  'nanonets': 'https://nanonets.com',
  'bluesheets': 'https://bluesheets.ai',
  'amelia': 'https://amelia.com',
  'zing-coach': 'https://zingcoach.com',
  'photo-ai-': 'https://photoai.com',
  'anything-api': 'https://anythingapi.com',
  'ai2sql': 'https://ai2sql.io',
  // From batch 41
  'pixero': 'https://pixero.com',
  'gravitywrite': 'https://gravitywrite.com',
  'ovom-care': 'https://ovomcare.com',
  'storyboard-hero': 'https://storyboardhero.com',
  'geoevident': 'https://geoevident.com',
  'ai-trip-planner': 'https://aitripplanner.com',
  'mobirise-ai-website-builder': 'https://mobirise.com',
  'vic-ai': 'https://vic.ai',
  'dynal-ai': 'https://dynalai.com',
  'asseti': 'https://asseti.io',
  'snackz-ai': 'https://snackz.ai',
  'sprout-social': 'https://sproutsocial.com',
  'sketchbubble-ai': 'https://sketchbubble.com',
  'playht': 'https://play.ht',
  // From batch 42
  'taplio': 'https://taplio.com',
  'lovable': 'https://lovable.dev',
  'mimica': 'https://mimica.io',
  'snapheadshots': 'https://snapheadshots.com',
  'vidiq': 'https://vidiq.com',
  'social-catfish-reverse-image-search': 'https://socialcatfish.com',
  'grok': 'https://x.ai/grok',
  'penguinbot': 'https://penguinbot.com',
  'dex': 'https://dex.com',
  'zonka-feedback': 'https://zonkafeedback.com',
  'fastai': 'https://fast.ai',
  'stylar': 'https://stylar.ai',
  'woxo-idea-to-videos': 'https://woxo.io',
  'coursera': 'https://coursera.org',
  // From batch 43
  'wisdomise': 'https://wisdomise.com',
  'crewai': 'https://crewai.com',
  'coldconvert': 'https://coldconvert.com',
  'jigso': 'https://jigso.ai',
  'google-imagen-3': 'https://deepmind.google/imagen3',
  'facecheck-id': 'https://facecheck.id',
  'novavoice': 'https://novavoice.ai',
  'neurons-ai': 'https://neurons.ai',
  'traycer': 'https://traycer.com',
  'anaplan': 'https://anaplan.com',
  'lookbook-ai': 'https://lookbook.ai',
  'shakespeare': 'https://shakespeare.ai',
  'seaart': 'https://seaart.ai',
  'echofox': 'https://echofox.ai',
  'pixlr': 'https://pixlr.com',
  // From batch 44
  'solvea': 'https://solvea.ai',
  'playarti': 'https://playarti.com',
  'myreport': 'https://myreport.ai',
  'stable-diffusion-web': 'https://stability.ai/stable-diffusion',
  'estimatic-ai': 'https://estimatic.ai',
  'hitpaw-fotorpea': 'https://hitpaw.com/fotorpea',
  'corelogic': 'https://corelogic.com',
  'lebesgue': 'https://lebesgue.ai',
  'shownotes': 'https://shownotes.com',
  'flint': 'https://flint.ai',
  'akool': 'https://akool.com',
  'magicslides': 'https://magicslides.app',
  'videomaker-invideo': 'https://invideo.io',
  'kaneai': 'https://kaneai.com',
  // From batch 45
  'devrev': 'https://devrev.ai',
  'craiyon': 'https://craiyon.com',
  'caret': 'https://caret.ai',
  'auto-gpt': 'https://autogpt.net',
  'workleap': 'https://workleap.ai',
  'snapdeck': 'https://snapdeck.com',
  'intercom': 'https://intercom.com',
  'wondershare-filmora': 'https://filmora.wondershare.com',
  'klariqo': 'https://klariqo.com',
  'demodesk': 'https://demodesk.com',
  'brandcrowd': 'https://brandcrowd.com',
  'gptgo': 'https://gptgo.ai',
  'paintitai': 'https://paintit.ai',
  'jetwriter-ai': 'https://jetwriter.ai',
  'sider': 'https://sider.io',
  // From batch 46
  'wan': 'https://wan.ai',
  'runcell': 'https://runcell.com',
  'dema-ai': 'https://dema.ai',
  'wallpapersfyi': 'https://wallpapersfyi.com',
  'lucid-engine': 'https://lucidengine.ai',
  'image-candy': 'https://imagecandy.com',
  'scite': 'https://scite.ai',
  'magic-hour-ai': 'https://magichour.ai',
  'quickmagic': 'https://quickmagic.com',
  'scottie': 'https://scottie.ai',
  'promptbase': 'https://promptbase.com',
  // From batch 47
  'vacay': 'https://vacay.ai',
  'stammer': 'https://stammer.ai',
  'template-net': 'https://template.net',
  'capacity': 'https://capacity.ai',
  'livedocs': 'https://livedocs.ai',
  'nominal': 'https://nominal.ai',
  'color-palette-flow': 'https://colorpaletteflow.com',
  'instantanswers': 'https://instantanswers.ai',
  'pitchbob-io': 'https://pitchbob.io',
  'kittl': 'https://kittl.com',
  'moclaw': 'https://moclaw.ai',
  'linerai': 'https://liner.ai',
  'plot-factory': 'https://plotfactory.ai',
  'chatronix': 'https://chatronix.com',
  'resumecoach': 'https://resumecoach.com',
  // From batch 48
  'astrocade': 'https://astrocade.ai',
  'remio': 'https://remio.com',
  'usemotion': 'https://usemotion.com',
  'slidesai': 'https://slidesai.io',
  'roamaround': 'https://roamaround.io',
  'smart-clerk': 'https://smartclerk.ai',
  'similar-video': 'https://similarvideo.com',
  'wondershare-virtulook': 'https://virtulook.wondershare.com',
  'onlook': 'https://onlook.com',
  'where-to': 'https://where.to',
  'kling-ai': 'https://klingai.com',
  'one-ai': 'https://oneai.com',
  'bizcard': 'https://bizcard.ai',
  'adobe-firefly': 'https://adobe.com/firefly',
  'blaze-sql': 'https://blazesql.com',
  // From batch 49
  'listing-pro-ai': 'https://listingproai.com',
  'fluig-ai': 'https://fluig.ai',
  'lessie-ai': 'https://lessie.ai',
  'kira': 'https://kira.ai',
  'smart-targeting': 'https://smarttargeting.ai',
  'walletfinder-ai': 'https://walletfinder.ai',
  'sonara': 'https://sonara.ai',
  'metagpt': 'https://metagpt.io',
  'stratupai': 'https://stratup.ai',
  'wordai': 'https://wordai.com',
  'pingprompt': 'https://pingprompt.com',
  'atlas': 'https://atlas.ai',
  'fathom': 'https://fathom.app',
  'superflows': 'https://superflows.ai',
  'miro': 'https://miro.com',
  // From batch 50
  'semrush-one': 'https://semrush.com',
  'just-build-things': 'https://justbuildthings.com',
  'simple-phones': 'https://simplephones.com',
  'inkfluence-ai': 'https://inkfluence.ai',
  'ai-video-cut': 'https://aivideocut.com',
  'skygen': 'https://skygen.ai',
  'pitch-monster': 'https://pitchmonster.io',
  'backlink-management': 'https://backlinkmanagement.ai',
  'sonia': 'https://sonia.ai',
  'findle-inventory': 'https://findle.io',
  'duolingo': 'https://duolingo.com',
  'character-ai': 'https://character.ai',
  'taja-ai': 'https://taja.ai',
  'cake-resume-checker': 'https://cakeresume.com',
  // From batch 51
  'freeletics': 'https://freeletics.com',
  'zepic': 'https://zepic.ai',
  'sofabrain': 'https://sofabrain.com',
  'perfectessaywriterai': 'https://perfectessaywriter.ai',
  'thema': 'https://thema.com',
  'audyo': 'https://audyo.ai',
  'ascn': 'https://ascn.ai',
  'ai-storyboard-generator': 'https://aistoryboardgenerator.com',
  'lorelight': 'https://lorelight.com',
  'productbot': 'https://productbot.ai',
  'build-ai': 'https://buildai.com',
  'cassidy': 'https://cassidy.ai',
  'ai-song-maker': 'https://aisongmaker.com',
  'prompthero': 'https://prompthero.com',
  'magicflow': 'https://magicflow.ai',
  // From batch 52
  'sahara-ai': 'https://sahara.ai',
  'healthee': 'https://healthee.ai',
  'aftersession': 'https://aftersession.com',
  'zoho-social': 'https://zoho.com/social',
  'accountabilabuddy': 'https://accountabilabuddy.com',
  'copilot2trip': 'https://copilot2trip.com',
  'salespeak-ai-website-grader': 'https://salespeak.ai',
  'pie': 'https://pie.ai',
  'perso-ai': 'https://perso.ai',
  'ponzu': 'https://ponzu.ai',
  'magicpost': 'https://magicpost.ai',
  'ganttpro': 'https://ganttpro.com',
  'sierra': 'https://sierra.ai',
  'hourone': 'https://hourone.ai',
  'salescred-pro': 'https://salescred.com',
  // From batch 53
  'memegen-ai': 'https://memegen.ai',
  'notch': 'https://notch.ai',
  'granola': 'https://granola.com',
  'rytr': 'https://rytr.me',
  'pixmaker-ai': 'https://pixmaker.ai',
  'chaton': 'https://chaton.ai',
  'adept': 'https://adept.ai',
  'overallgpt': 'https://overallgpt.com',
  'rev': 'https://rev.com',
  'brightedge': 'https://brightedge.com',
  'feedeo': 'https://feedeo.ai',
  'arcwise-ai': 'https://arcwise.ai',
  'cimphony': 'https://cimphony.com',
  'cheatgpt': 'https://cheatgpt.com',
  'mixaudio': 'https://mixaudio.ai',
  // From batch 54
  'ninja-ai': 'https://ninja.ai',
  'airbook': 'https://airbook.com',
  'vid-ai': 'https://vid.ai',
  'perfectgift': 'https://perfectgift.ai',
  'project-mirage': 'https://projectmirage.ai',
  'liveperson': 'https://liveperson.com',
  'openart': 'https://openart.ai',
  'natix-network': 'https://natix.io',
  'gifts-ai': 'https://giftsai.com',
  'hugo': 'https://hugo.ai',
  'angel-ai-company': 'https://angelai.company',
  'markopolo': 'https://markopolo.com',
  'stockimg-ai': 'https://stockimg.ai',
  'editapp-ai': 'https://editapp.ai',
  'hostcomm-ai-agent': 'https://hostcomm.com',
  // From batch 55
  'tinyfish': 'https://tinyfish.ai',
  'bigshort': 'https://bigshort.ai',
  'copilot': 'https://copilot.microsoft.com',
  'praktika-ai': 'https://praktika.ai',
  'summify': 'https://summify.io',
  'blackore': 'https://blackore.io',
  'chatbeat': 'https://chatbeat.ai',
  'top-vs-best': 'https://topvsbest.com',
  'wokelo': 'https://wokelo.ai',
  'zylon': 'https://zylon.ai',
  'photomath': 'https://photomath.com',
  'visionstory': 'https://visionstory.ai',
  'ai-invitation-generator': 'https://aiinvitationgenerator.com',
  'backlinkgpt': 'https://backlinkgpt.com',
  'n8n': 'https://n8n.io',
  // From batch 56
  'generor': 'https://generor.ai',
  'caspa-ai': 'https://caspa.ai',
  'clipchamp': 'https://clipchamp.com',
  'captions': 'https://captions.ai',
  'paraphraser-io': 'https://paraphraser.io',
  'gptzero': 'https://gptzero.me',
  'asana': 'https://asana.com',
  'glam-ai': 'https://glamai.com',
  'consensus': 'https://consensus.ai',
  'karavideo': 'https://karavideo.ai',
  'suggest-gift': 'https://suggestgift.com',
  'slideteam-ai-presentation-generator': 'https://slideteam.ai',
  'befreed': 'https://befreed.io',
  'clickup': 'https://clickup.com',
  // From batch 57
  'desksense': 'https://desksense.com',
  'real-time-design-collov': 'https://collov.com',
  'gptforwork': 'https://gptforwork.com',
  'atomic-bot': 'https://atomicbot.ai',
  'replit': 'https://replit.com',
  'soundraw': 'https://soundraw.io',
  'tely-ai': 'https://telyai.com',
  'socialbee': 'https://socialbee.io',
  'magnific-ai-image-generator': 'https://magnific.ai',
  'kimi': 'https://kimi.moonshot.cn',
  'vibescan': 'https://vibescan.com',
  'assembly': 'https://assembly.com',
  'plane': 'https://plane.so',
  'ai-image-to-caption-generator': 'https://aiimagecaptiongenerator.com',
  // From batch 58
  'gymbuddy-ai': 'https://gymbuddy.ai',
  'moonhub': 'https://moonhub.ai',
  'humata-ai': 'https://humata.ai',
  'paintshoppro': 'https://paintshoppro.com',
  'videotoblog': 'https://videotoblog.com',
  'mirai': 'https://mirai.chat',
  'webbotify': 'https://webbotify.com',
  'terrakotta': 'https://terrakotta.ai',
  'agentverse': 'https://agentverse.ai',
  'dall-e-3': 'https://openai.com/dall-e-3',
  'unifab-video-enhancer': 'https://unifab.io',
  'abby': 'https://abby.com',
  'virtual-staging-ai': 'https://virtualstagingai.com',
  'diffusionbee': 'https://diffusionbee.com',
  // From batch 59
  'getfreed': 'https://getfreed.ai',
  'browse-ai': 'https://browse.ai',
  'perplexity-ai': 'https://perplexity.ai',
  'site123': 'https://site123.com',
  'lindyai': 'https://lindy.ai',
  'osum': 'https://osum.com',
  'meshy': 'https://meshy.ai',
  'moonbeam': 'https://moonbeam.ai',
  'amazon-q-developer': 'https://aws.amazon.com/q',
  'tailor-brands': 'https://tailorbrands.com',
  'momentic': 'https://momentic.ai',
  'pandada-ai': 'https://pandada.ai',
  'zencall-ai': 'https://zencall.ai',
  'quadratic': 'https://quadratic.co',
  'vondy-ai': 'https://vondy.ai',
  // From batch 60
  'accio-sourcing': 'https://accio.com',
  'daloopa': 'https://daloopa.com',
  'softr': 'https://softr.io',
  'free-ai-essay-writer': 'https://freeaiessaywriter.com',
  'faceswap-ai': 'https://faceswap.ai',
  'gift-ideas-ai': 'https://giftideasai.com',
  'imagecreator': 'https://imagecreator.ai',
  'buffer': 'https://buffer.com',
  'llama': 'https://llama.meta.com',
  'pabbly-connect': 'https://pabbly.com',
  'windsurf': 'https://windsurf.ai',
  'uncensored-com': 'https://uncensored.com',
  'anon': 'https://anon.com',
  'travel-plan-ai': 'https://travelplanai.com',
  // From batch 61
  'algolia': 'https://algolia.com',
  'adoro': 'https://adora.ai',
  'smodin': 'https://smodin.io',
  'helium-10': 'https://helium10.com',
  'spoke': 'https://spoke.ai',
  'wix-adi': 'https://wix.com/adi',
  'incredible': 'https://incredible.com',
  'pixite': 'https://pixite.ai',
  'cheat-layer': 'https://cheatlayer.com',
  'blueshift': 'https://blueshift.com',
  'langdock': 'https://langdock.com',
  'aaavatar': 'https://aaavatar.ai',
  'cogna': 'https://cogna.ai',
  'viggle': 'https://viggle.ai',
  // From batch 62
  'cgdream': 'https://cgdream.ai',
  'spikes-studio': 'https://spikes.studio',
  'stunning': 'https://stunning.app',
  'appdeploy': 'https://appdeploy.ai',
  'squirrly-seo': 'https://squirrly.co',
  'jammable': 'https://jammable.com',
  'vidau': 'https://vidau.ai',
  'filo': 'https://filo.ai',
  'photosonic-ai': 'https://photosonic.ai',
  'tollbit': 'https://tollbit.com',
  'hyperbound': 'https://hyperbound.ai',
  'baby-agi': 'https://babyagi.com',
  'dora-ai': 'https://dora.ai',
  'pdnob-image-translator': 'https://pdnob.com',
  'onereach-ai': 'https://onereach.ai',
  // From batch 63
  'codegeex': 'https://codegeex.com',
  'fitbod': 'https://fitbod.me',
  'boomy': 'https://boomy.com',
  'magic-travel': 'https://magictravel.ai',
  'reclaim': 'https://reclaim.ai',
  'namelix': 'https://namelix.com',
  'sellerpic': 'https://sellerpic.com',
  'we-made-a-story': 'https://wemadeastory.com',
  'avatar-ai': 'https://avataraai.com',
  'cala': 'https://cala.com',
  'skarbe': 'https://skarbe.com',
  'preswald': 'https://preswald.com',
  'b12io': 'https://b12.io',
  'shortmake': 'https://shortmake.com',
  // From batch 64
  'jestor': 'https://jestor.com',
  'patterned-ai': 'https://patterned.ai',
  'deepchecks': 'https://deepchecks.com',
  'autocut': 'https://autocut.io',
  'paraflow': 'https://paraflow.io',
  'bika-ai': 'https://bika.ai',
  'shortwave': 'https://shortwave.com',
  'magictrips': 'https://magictrips.com',
  'conkerai': 'https://conker.ai',
  'artlist': 'https://artlist.io',
  'kubiya': 'https://kubiya.ai',
  'soniox-speech-to-text': 'https://soniox.com',
  'greenlite': 'https://greenlite.ai',
  // From batch 65
  'dr-muscle': 'https://drmuscle.com',
  'ai-social-media-post-generator-or-semrush': 'https://semrush.com',
  'qodo': 'https://qodo.ai',
  'anara': 'https://anara.com',
  'hatch': 'https://hatch.ai',
  'vetted': 'https://vetted.ai',
  'tempolor': 'https://tempolor.com',
  'deepseek': 'https://deepseek.com',
  'wondershare-presentory': 'https://presentory.wondershare.com',
  'magiclight': 'https://magiclight.ai',
  'cosupport-ai': 'https://cosupport.ai',
  'jungleai': 'https://jungleai.com',
  'munch': 'https://munch.media',
  // From batch 66
  'studio': 'https://studio.com',
  'velo': 'https://velo.com',
  'vibeo': 'https://vibeo.io',
  'noodle-seed': 'https://noodleseed.com',
  'tldv': 'https://tldv.io',
  'trigify': 'https://trigify.com',
  'ingestai': 'https://ingestai.io',
  'hootsuite': 'https://hootsuite.com',
  'tabnine': 'https://tabnine.com',
  'jotform-ai-agents': 'https://jotform.com',
  'cockatoo': 'https://cockatoo.ai',
  'marketingblock-ai': 'https://marketingblocks.ai',
  'spotter-studio': 'https://spotterstudio.com',
  'capcut': 'https://capcut.com',
  // From batch 67
  'undetectable-chatgpt-chrome-extension': 'https://undetectable.ai',
  'yarnit': 'https://yarnit.app',
  'productai': 'https://productai.com',
  'graswald': 'https://graswald.com',
  'captain': 'https://captain.io',
  'deli': 'https://deli.io',
  'ai-phone': 'https://aiphone.ai',
  'mcp-showcase': 'https://mcp-showcase.com',
  'sapling': 'https://sapling.ai',
  'faceswap': 'https://faceswap.com',
  'fraimebot': 'https://fraimebot.com',
  'ironclaw': 'https://ironclaw.ai',
  'namy-ai': 'https://namy.ai',
  'taggy': 'https://taggy.ai',
  // From batch 68
  'shorts-generator': 'https://shortsgenerator.app',
  'pencil': 'https://pencil.com',
  'validator-ai': 'https://validator.ai',
  'prezi': 'https://prezi.com',
  'network-ai': 'https://networkai.com',
  'katalis-ai': 'https://katalis.ai',
  'sloneek': 'https://sloneek.com',
  'inworld': 'https://inworld.ai',
  'ai-experiments': 'https://aiexperiments.withgoogle.com',
  'chartpixel': 'https://chartpixel.com',
  'turncage': 'https://turncage.com',
  'flash': 'https://flash.app',
  'outreach': 'https://outreach.io',
  'mirror': 'https://mirror.xyz',
  // From batch 69
  'uipath': 'https://uipath.com',
  'graphy': 'https://graphy.com',
  'straico': 'https://straico.com',
  'qbiq': 'https://qbiq.com',
  'pixela-ai': 'https://pixela.ai',
  'clearscope': 'https://clearscope.com',
  'ema': 'https://ema.com',
  'regie': 'https://regie.ai',
  'edge-hound': 'https://edgehound.com',
  'langchain': 'https://langchain.com',
  'automateed': 'https://automateed.com',
  'limbic': 'https://limbic.com',
  'build0': 'https://build0.com',
  'drift': 'https://drift.com',
  'kraftful': 'https://kraftful.com',
  // From batch 70
  'sensay': 'https://sensay.io',
  'fellow': 'https://fellow.app',
  'supermanage-ai': 'https://supermanage.ai',
  'zoom-ai-companion': 'https://zoom.ai',
  'ai-magicx': 'https://aimagicx.ai',
  'undetectable-ai-pro': 'https://undetectable.ai',
  'travelnaut': 'https://travelnaut.com',
  'kaedim': 'https://kaedim.com',
  'namecheap-logo-maker': 'https://namecheap.com/logo-maker',
  'lets-enhance': 'https://letsenhance.io',
  'kinetix': 'https://kinetix.ai',
  'adcreativeai': 'https://adcreative.ai',
  'durable-co': 'https://durable.co',
  'deepmotion': 'https://deepmotion.com',
  // From batch 1 (rescraped)
  'gencraft': 'https://gencraft.ai',
  'looq-ai': 'https://looq.ai',
  'vexub': 'https://vexub.com',
  'hostinger-reach': 'https://hostinger.com',
  'teal-resume-builder': 'https://tealhq.com',
  'trade-ideas': 'https://tradeideas.com',
  'drafthorse-ai': 'https://drafthorse.ai',
  'replika': 'https://replika.com',
  'ai-text-humanizer': 'https://aitexthumanizer.com',
  'ai-prompt-library': 'https://aipromptlibrary.com',
  'angry-email-translator': 'https://angryemailtranslator.com',
  'eightfold': 'https://eightfold.ai',
  'ebsynth': 'https://ebsynth.com',
  'shopify': 'https://shopify.com',
  'arya-ai': 'https://arya.ai',
  'xano': 'https://xano.com',
  'lumana': 'https://lumana.ai',
  'mimicpc': 'https://mimicpc.com',
  'sapien': 'https://sapien.ai',
  'ella': 'https://ella.novella.io',
  // Fallback popular tools
  'claude': 'https://claude.ai',
  'chatgpt': 'https://chatgpt.com',
  'perplexity-ai': 'https://perplexity.ai',
  'gemini': 'https://gemini.google.com',
  'midjourney': 'https://www.midjourney.com',
  'stable-diffusion': 'https://stability.ai',
  'dall-e-3': 'https://openai.com/dall-e-3',
  'llama': 'https://llama.meta.com',
  'mistral': 'https://mistral.ai',
  'grok': 'https://x.ai/grok',
  'copilot': 'https://copilot.microsoft.com',
  'cursor': 'https://cursor.com',
  'windsurf': 'https://windsurf.ai',
  'replit': 'https://replit.com',
  'v0': 'https://v0.dev',
  'bolt': 'https://bolt.new',
  'sora': 'https://openai.com/sora',
  'runway': 'https://runwayml.com',
  'pika': 'https://pika.art',
  'leonardo-ai': 'https://leonardo.ai',
  'jasper': 'https://jasper.ai',
  'gamma': 'https://gamma.app',
  'synthesia': 'https://synthesia.io',
  'heygen': 'https://heygen.com',
};

// Anti-ban patterns
const SOCIAL_EXCLUDE = ['twitter.com', 'x.com', 'linkedin.com', 'youtube.com', 'github.com', 'facebook.com', 'instagram.com'];
const AFFILIATE_EXCLUDE = [
  'monica.im', 'affiliate', 'ref=', 'partner', 'invitation',
  // Common affiliate networks
  'prf.hn', 'pxf.io', 'soofy.io', 'leonardoai.pxf.io',
  'getsoofy', 'tool.uses.io', 'apps.softr.io',
  'partner', 'affiliate', 'ref', 'campaign=',
  // Via/tracking params
  'via=', 'ref=', 'aff=', 'partner=',
  // Specific tracked domains
  'magicform.ai', 'synthesia.io', 'eesel.ai',
  // More affiliate patterns
  'source=', 'aff_id=', 'offer_id=', 'campaign=',
  'hostg.xyz', 'murf.ai',
  // Specific tracked domains
  'writecream.com',
  // Affiliate networks
  'linksynergy.com',
  // Tracked URL params
  'fpr=', '?fpr', 'rc=', '?r=', 'a_aid=', 'sjv.io', 'rtyxhnpab4js', 'imp.i384100.net', 'get.zonkafeedback.com', 'web.clickup.com', 'get.socialbee.io', 'accio.com', 'i.helium10.com', 'go.reclaim.ai', 'www.magiclight.ai/official-website', 'hub.yarnit.app',
];

// === HELPERS ===
function randDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomUA() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const tempPath = filepath + '.tmp';
    const file = fs.createWriteStream(tempPath);
    
    const request = protocol.get(url, {
      headers: {
        'User-Agent': getRandomUA(),
        'Accept': 'image/webp,image/apng,image/*,*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.futurepedia.io/',
      },
      timeout: 15000
    }, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        file.close();
        downloadFile(response.headers.location, filepath).then(resolve).catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(tempPath, () => {});
        reject(new Error(`HTTP ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        fs.rename(tempPath, filepath, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
    
    request.on('error', (err) => {
      file.close();
      fs.unlink(tempPath, () => {});
      reject(err);
    });
    
    request.on('timeout', () => {
      request.destroy();
      reject(new Error('Download timeout'));
    });
  });
}

async function downloadLogo(imageUrl, slug, dir) {
  if (!imageUrl || !imageUrl.includes('cdn2.futurepedia.io')) return null;
  try {
    const ext = path.extname(new URL(imageUrl).pathname) || '.png';
    const filename = `${slug}${ext}`;
    const filepath = path.join(dir, filename);
    
    if (fs.existsSync(filepath)) {
      return `/logos/${filename}`;
    }
    
    await downloadFile(imageUrl, filepath);
    return `/logos/${filename}`;
  } catch (err) {
    return null;
  }
}

// === SITEMAP FETCHING ===
async function fetchSitemap() {
  console.log('📡 Fetching sitemap from Futurepedia...');
  
  // Check cache
  if (fs.existsSync(SITEMAP_CACHE)) {
    const stats = fs.statSync(SITEMAP_CACHE);
    const age = Date.now() - stats.mtime.getTime();
    if (age < 3600000) { // 1 hour cache
      console.log('  Using cached sitemap (freshness < 1h)');
      return fs.readFileSync(SITEMAP_CACHE, 'utf8');
    }
  }
  
  try {
    const content = await new Promise((resolve, reject) => {
      https.get(SITEMAP_URL, {
        headers: { 'User-Agent': getRandomUA() },
        timeout: 30000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      }).on('error', reject).on('timeout', () => reject(new Error('Timeout')));
    });
    
    fs.writeFileSync(SITEMAP_CACHE, content);
    console.log(`  ✓ Fetched and cached sitemap (${content.length} bytes)`);
    return content;
  } catch (err) {
    // Try cached version on error
    if (fs.existsSync(SITEMAP_CACHE)) {
      console.log('  ⚠ Fetch failed, using stale cache');
      return fs.readFileSync(SITEMAP_CACHE, 'utf8');
    }
    throw err;
  }
}

function parseSitemap(xml) {
  const locMatches = xml.match(/<loc>([^<]+)<\/loc>/g) || [];
  const urls = locMatches
    .map(m => m.replace(/<\/?loc>/g, ''))
    .filter(url => url.includes('/tool/'));
  
  console.log(`  Found ${urls.length} tool URLs`);
  return urls;
}

function createBatches(urls, size) {
  const batches = [];
  for (let i = 0; i < urls.length; i += size) {
    batches.push(urls.slice(i, i + size));
  }
  return batches;
}

function loadBatches() {
  if (fs.existsSync(BATCHES_FILE)) {
    return JSON.parse(fs.readFileSync(BATCHES_FILE, 'utf8'));
  }
  return null;
}

function saveBatches(batches) {
  fs.writeFileSync(BATCHES_FILE, JSON.stringify(batches, null, 2));
}

function loadProgress() {
  if (fs.existsSync(PROGRESS_FILE)) {
    return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
  }
  return { completed: [], failed: {}, batchResults: {} };
}

function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

// === BROWSER SETUP ===
async function createBrowser() {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
    ]
  });
  
  const context = await browser.newContext({
    userAgent: getRandomUA(),
    viewport: { width: 1280, height: 800 },
    locale: 'en-US',
    timezoneId: 'America/New_York',
  });
  
  return { browser, context };
}

// === DATA EXTRACTION ===
async function extractToolData(page, url) {
  const data = {};
  const maxRetries = 2;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await delay(randDelay(2000, 4000));
      
      // === IDENTIFICATION ===
      const name = await page.$eval('h1', el => el.textContent.trim()).catch(() => null);
      if (!name) throw new Error('No h1 found');
      data.name = name;
      
      const slugMatch = url.match(/\/tool\/([^/]+)/);
      data.slug = slugMatch ? slugMatch[1] : slugify(name);
      data.source_url = url;
      
      // === OFFICIAL WEBSITE ===
      const allLinks = await page.$$('a[href*="://"]');
      let websiteUrl = null;
      
      // Strategy 1: Look for button with exact "visit website" text
      for (const link of allLinks) {
        const text = (await link.textContent().catch(() => '')).trim().toLowerCase();
        const href = await link.getAttribute('href').catch(() => '');
        
        if (SOCIAL_EXCLUDE.some(d => href.includes(d))) continue;
        if (AFFILIATE_EXCLUDE.some(d => href.includes(d))) continue;
        if (href.includes('futurepedia')) continue;
        if (!href.startsWith('http')) continue;
        
        if (text === 'visit website' || text === 'visit site' || text === 'try it' || text === 'visit') {
          // Skip affiliate links
          if (!AFFILIATE_EXCLUDE.some(d => href.includes(d))) {
            websiteUrl = href;
            break;
          }
        }
      }
      
      // Strategy 2: Look for any external link with class containing 'visit', 'button', 'cta'
      if (!websiteUrl) {
        for (const link of allLinks) {
          const href = await link.getAttribute('href').catch(() => '');
          if (SOCIAL_EXCLUDE.some(d => href.includes(d))) continue;
          // Skip affiliate links
          if (AFFILIATE_EXCLUDE.some(d => href.includes(d))) continue;
          if (href.includes('futurepedia')) continue;
          if (!href.startsWith('http')) continue;
          
          const classAttr = await link.getAttribute('class').catch(() => '');
          if (/visit|button|cta|external|official/i.test(classAttr)) {
            websiteUrl = href;
            break;
          }
        }
      }
      
      // Strategy 3: Fallback to KNOWN_OFFICIAL_URLS
      if (!websiteUrl && KNOWN_OFFICIAL_URLS[data.slug]) {
        websiteUrl = KNOWN_OFFICIAL_URLS[data.slug];
      }
      
      data.website_url = websiteUrl;
      
      // === LOGO ===
      const logoEl = await page.$('img[alt*="Logo"]');
      if (logoEl) {
        const src = await logoEl.getAttribute('src').catch(() => null);
        if (src && src.includes('cdn2.futurepedia.io')) {
          data.logo_url = src;
        }
      }
      
      if (!data.logo_url) {
        const imgs = await page.$$('img');
        for (const img of imgs) {
          const alt = await img.getAttribute('alt').catch(() => '');
          const src = await img.getAttribute('src').catch(() => '');
          if ((alt.toLowerCase().includes('logo') || alt === data.name + ' Logo') && src.includes('cdn2')) {
            data.logo_url = src;
            break;
          }
        }
      }
      
      // === TAGLINE ===
      const h1El = await page.$('h1');
      if (h1El) {
        const tagline = await h1El.evaluate(el => {
          const next = el.nextElementSibling;
          return next ? next.textContent.trim() : '';
        });
        if (tagline && tagline.length > 10 && tagline.length < 200) {
          data.tagline = tagline;
        }
      }
      
      // === DESCRIPTION ===
      const h2s = await page.$$('h2');
      for (const h2 of h2s) {
        const text = await h2.textContent().catch(() => '');
        if (text.includes('What is ')) {
          const next = await h2.evaluateHandle(el => el.nextElementSibling);
          if (next) {
            data.description = await next.evaluate(el => el.textContent.trim());
            break;
          }
        }
      }
      
      // === CATEGORIES ===
      const categories = [];
      const categoryBadges = await page.$$('a[href*="/ai-"]');
      for (const link of categoryBadges) {
        const href = await link.getAttribute('href').catch(() => '');
        const text = await link.textContent().catch(() => '');
        if (href.match(/^\/ai-[\w-]+$/) && text && text.length > 2 && text.length < 50) {
          categories.push({ name: text.replace(/\(\d+\)/, '').trim(), slug: href.replace('/', '') });
        }
      }
      const seen = new Set();
      data.categories = categories.filter(c => {
        if (seen.has(c.slug)) return false;
        seen.add(c.slug);
        return true;
      });
      
      // === GET ALL H3/H4 HEADINGS (used by multiple sections) ===
      const h3s = await page.$$('h3, h4');
      
      // === PRICING ===
      data.pricing_type = 'unknown';
      data.pricing_tiers = [];
      for (const h3 of h3s) {
        const text = await h3.textContent().catch(() => '');
        if (text.includes('Pricing')) {
          const next = await h3.evaluateHandle(el => el.nextElementSibling);
          if (next) {
            const pricingText = await next.evaluate(el => el.innerText);
            const lower = pricingText.toLowerCase();
            if (lower.includes('free') && !lower.includes('paid')) data.pricing_type = 'free';
            else if (lower.includes('free') && lower.includes('paid')) data.pricing_type = 'freemium';
            else if (lower.includes('contact')) data.pricing_type = 'contact';
            else data.pricing_type = 'paid';
            
            const priceMatches = pricingText.match(/\$\d+/g) || [];
            if (priceMatches.length > 0) data.price_monthly = parseInt(priceMatches[0].replace('$', ''));
            
            data.pricing_tiers = pricingText.split('\n').filter(l => l.trim()).slice(0, 10);
          }
          break;
        }
      }
      
      // === FEATURES / PROS / CONS ===
      const features = [], pros = [], cons = [];
      
      for (const h3 of h3s) {
        const text = await h3.textContent().catch(() => '');
        
        if (text.includes('Key Features') || text.includes('Features')) {
          const items = await h3.evaluate(el => {
            const result = [];
            let sibling = el.nextElementSibling;
            let count = 0;
            while (sibling && count < 20) {
              sibling.querySelectorAll('span, li, p').forEach(s => {
                const t = s.textContent.trim();
                if (t && t.length > 5) result.push(t);
              });
              sibling = sibling.nextElementSibling;
              count++;
            }
            return result.slice(0, 15);
          });
          features.push(...items);
        }
        
        if (text.toLowerCase().includes('pros')) {
          const next = await h3.evaluateHandle(el => el.nextElementSibling);
          if (next) {
            const items = await next.evaluate(el => {
              return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 5);
            });
            pros.push(...items.slice(0, 5));
          }
        }
        
        if (text.toLowerCase().includes('cons') || text.toLowerCase().includes('drawbacks')) {
          const next = await h3.evaluateHandle(el => el.nextElementSibling);
          if (next) {
            const items = await next.evaluate(el => {
              return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 5);
            });
            cons.push(...items.slice(0, 5));
          }
        }
      }
      
      data.features = [...new Set(features)].slice(0, 15);
      data.pros = [...new Set(pros)].slice(0, 5);
      data.cons = [...new Set(cons)].slice(0, 5);
      
      // === USE CASES ===
      for (const h3 of h3s) {
        const text = await h3.textContent().catch(() => '');
        if (text.includes('Who is Using')) {
          const next = await h3.evaluateHandle(el => el.nextElementSibling);
          if (next) {
            const items = await next.evaluate(el => {
              return Array.from(el.querySelectorAll('li, span')).map(e => e.textContent.trim()).filter(t => t.length > 3);
            });
            data.use_cases = [...new Set(items)].slice(0, 8);
          }
          break;
        }
      }
      
      // === RATINGS ===
      const ratingEl = await page.$('[class*="rating"], [class*="stars"]');
      if (ratingEl) {
        const rating = await ratingEl.evaluate(el => {
          const text = el.textContent || '';
          const match = text.match(/(\d+\.?\d*)\s*(?:out of)?\/?\s*5/);
          return match ? parseFloat(match[1]) : null;
        });
        if (rating) data.avg_rating = rating;
      }
      
      const reviewEl = await page.$('[class*="review"]');
      if (reviewEl) {
        const reviewText = await reviewEl.textContent().catch(() => '');
        const match = reviewText.match(/(\d+)\s*(?:user\s+)?reviews?/i);
        if (match) data.review_count = parseInt(match[1]);
      }
      
      // === SOCIAL LINKS ===
      const socialLinks = {};
      const socialLinks2 = await page.$$('a[href*="twitter.com"], a[href*="x.com"], a[href*="linkedin.com"], a[href*="youtube.com"]');
      for (const link of socialLinks2) {
        const href = await link.getAttribute('href').catch(() => '');
        if (href && !href.includes('futurepedia')) {
          if (href.includes('twitter.com') || href.includes('x.com')) socialLinks.twitter = href;
          else if (href.includes('linkedin.com')) socialLinks.linkedin = href;
          else if (href.includes('youtube.com')) socialLinks.youtube = href;
        }
      }
      if (Object.keys(socialLinks).length > 0) data.social_links = socialLinks;
      
      // === API / VIDEO ===
      data.has_api = !!(await page.$('[class*="api"]'));
      const iframe = await page.$('iframe[src*="youtube"]');
      if (iframe) {
        data.has_embed = true;
        data.video_url = await iframe.getAttribute('src').catch(() => null);
      }
      
      // === VERIFIED / UPDATED ===
      data.verified = !!(await page.$('[class*="verified"]'));
      const updatedEl = await page.$('[class*="updated"], [class*="date"]');
      if (updatedEl) {
        const updatedText = await updatedEl.textContent().catch(() => '');
        const dateMatch = updatedText.match(/\d{2}\/\d{2}\/\d{4}/);
        if (dateMatch) data.updated_date = dateMatch[0];
      }
      
      return data;
      
    } catch (err) {
      if (attempt === maxRetries) throw err;
      console.log(`    Retry ${attempt + 1}: ${err.message}`);
      await delay(randDelay(3000, 5000));
    }
  }
}

// === BATCH SCRAPER ===
async function scrapeBatch(batchIndex, urls) {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`  BATCH ${batchIndex + 1} — ${urls.length} tools`);
  console.log(`${'═'.repeat(60)}`);
  
  const progress = loadProgress();
  const batchOutput = `${outputBase}-batch-${batchIndex}.json`;
  const batchResults = [];
  
  // Create logos directory
  if (scrapeLogos && !fs.existsSync(logosDir)) {
    fs.mkdirSync(logosDir, { recursive: true });
  }
  
  const { browser, context } = await createBrowser();
  const page = await context.newPage();
  
  let batchSuccess = 0;
  let batchErrors = 0;
  
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    const toolSlug = url.match(/\/tool\/([^/]+)/)?.[1] || `unknown-${i}`;
    
    // Skip already completed
    if (progress.completed.includes(url)) {
      console.log(`  ⏭ [${i + 1}/${urls.length}] Already done: ${toolSlug}`);
      continue;
    }
    
    console.log(`\n  → [${i + 1}/${urls.length}] ${toolSlug}`);
    
    try {
      const data = await extractToolData(page, url);
      
      if (data.name) {
        // Download logo
        if (scrapeLogos && data.logo_url) {
          process.stdout.write('    📥 Downloading logo... ');
          const localPath = await downloadLogo(data.logo_url, data.slug, logosDir);
          if (localPath) {
            data.logo_url = localPath;
            console.log('✓');
          } else {
            console.log('✗');
          }
        }
        
        batchResults.push(data);
        progress.completed.push(url);
        console.log(`    ✓ ${data.name}`);
        console.log(`      Logo: ${data.logo_url ? '✓' : '✗'} | Website: ${data.website_url || 'unknown'}`);
        batchSuccess++;
        
        // Save partial progress
        saveProgress(progress);
      }
    } catch (err) {
      console.error(`    ✗ Error: ${err.message}`);
      progress.failed[url] = err.message;
      batchErrors++;
      saveProgress(progress);
    }
    
    // Rate limiting between requests
    if (i < urls.length - 1) {
      const waitTime = randDelay(4000, 8000);
      console.log(`    ⏳ Waiting ${waitTime}ms...`);
      await delay(waitTime);
    }
  }
  
  // Longer break after batch
  console.log(`\n  😴 Batch complete. Taking 30s break before next batch...`);
  await delay(30000);
  
  await browser.close();
  
  // Save batch results
  fs.writeFileSync(batchOutput, JSON.stringify({
    batch: batchIndex,
    scraped_at: new Date().toISOString(),
    total: batchResults.length,
    tools: batchResults
  }, null, 2));
  
  progress.batchResults[batchIndex] = {
    success: batchSuccess,
    errors: batchErrors,
    output: batchOutput
  };
  saveProgress(progress);
  
  console.log(`\n  ✓ Batch ${batchIndex + 1} done: ${batchSuccess} success, ${batchErrors} errors`);
  
  return { success: batchSuccess, errors: batchErrors };
}

// === STATUS ===
function showProgressStatus(batches, progress) {
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║  Futurepedia Full Scraper — Status           ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Total tools discovered:  ${String(batches.reduce((a, b) => a + b.length, 0)).padStart(4)}`);
  console.log(`║  Total batches:           ${String(batches.length).padStart(4)}`);
  console.log(`║  Batch size:              ${BATCH_SIZE}`);
  console.log(`║  Completed:               ${String(progress.completed.length).padStart(4)}`);
  console.log(`║  Failed:                  ${String(Object.keys(progress.failed).length).padStart(4)}`);
  console.log('╠══════════════════════════════════════════════════╣');
  console.log('║  Per-batch status:');
  
  batches.forEach((batch, i) => {
    const batchDone = batch.filter(url => progress.completed.includes(url)).length;
    const batchFailed = Object.values(progress.failed).filter((_, idx) => idx < batch.length).length;
    const pct = Math.round((batchDone / batch.length) * 100);
    console.log(`║    Batch ${String(i + 1).padStart(2)}: ${String(batchDone).padStart(2)}/${batch.length} (${pct}%) ${pct === 100 ? '✓' : '○'}`);
  });
  
  console.log('╚══════════════════════════════════════════════════╝');
}

// === MAIN ===
async function main() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  Futurepedia Full Scraper — Batch Mode        ║');
  console.log('╚══════════════════════════════════════════════════╝');
  
  // Load or create batches
  let batches = loadBatches();
  let urls = [];
  
  if (!batches) {
    console.log('\n📡 Step 1: Fetching sitemap...');
    const sitemap = await fetchSitemap();
    urls = parseSitemap(sitemap);
    batches = createBatches(urls, BATCH_SIZE);
    saveBatches(batches);
    console.log(`\n✓ Created ${batches.length} batches of ~${BATCH_SIZE} tools each`);
  } else {
    const total = batches.reduce((a, b) => a + b.length, 0);
    console.log(`\n✓ Loaded ${batches.length} batches from cache (${total} total tools)`);
  }
  
  const progress = loadProgress();
  
  if (showStatus) {
    showProgressStatus(batches, progress);
    return;
  }
  
  if (targetBatch !== null) {
    // Run specific batch
    if (targetBatch < 1 || targetBatch > batches.length) {
      console.error(`Invalid batch number. Choose 1-${batches.length}`);
      process.exit(1);
    }
    console.log(`\n🎯 Running batch ${targetBatch} only`);
    await scrapeBatch(targetBatch - 1, batches[targetBatch - 1]);
  } else if (runAll) {
    // Run all batches sequentially
    console.log(`\n🚀 Running ALL ${batches.length} batches sequentially`);
    console.log(`   Estimated time: ${batches.length * 15 / 60 | 0}h ${batches.length * 15 % 60}m`);
    console.log('   (with mandatory 30s breaks between batches)');
    
    for (let i = 0; i < batches.length; i++) {
      const batchUrls = batches[i].filter(url => !progress.completed.includes(url));
      
      if (batchUrls.length === 0) {
        console.log(`\n⏭ Batch ${i + 1} already complete, skipping...`);
        continue;
      }
      
      console.log(`\n⏳ Batch ${i + 1} has ${batchUrls.length} remaining tools`);
      await scrapeBatch(i, batchUrls);
    }
    
    console.log('\n\n🎉 ALL BATCHES COMPLETE!');
  } else {
    // Interactive mode
    console.log('\n📋 Available commands:');
    console.log('  --batch N    Run batch N only');
    console.log('  --all       Run all batches sequentially');
    console.log('  --status    Show progress status');
    console.log('\n📊 Progress:');
    showProgressStatus(batches, progress);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});