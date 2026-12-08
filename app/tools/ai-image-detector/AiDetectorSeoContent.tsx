import React from 'react';
import Link from 'next/link';
import styles from './AiDetectorSeoContent.module.css';

const FAQS = [
  {
    q: 'What is an AI image detector?',
    a: 'An AI image detector is a neural image analysis tool trained to identify statistical and visual patterns commonly produced by synthetic image generators such as Midjourney or Stable Diffusion, and distinguish them from real photographs.',
  },
  {
    q: 'How can I check if an image is AI-generated?',
    a: 'Upload a JPEG, JPG, PNG, or WebP file into the AI image detector online above, click "Analyze Image", and wait a few seconds for the local browser model to finish scanning. You can also combine visual inspection (hands, text, lighting consistency) with this model estimate.',
  },
  {
    q: 'Is there a free AI image detector online?',
    a: 'Yes. This free AI image detector runs directly in your browser without signup, credits, or watermarks. Because the ONNX model executes on your own device, there are no per-scan server fees.',
  },
  {
    q: 'What is the difference between an AI image detector and an AI photo detector?',
    a: 'In everyday use, AI image detector, AI photo detector, AI image checker, and image AI detector refer to the same category of inspection tools. Some specialized detectors focus only on camera-style photographs, while general vision classifiers evaluate both synthetic photos and digital artwork.',
  },
  {
    q: 'Can an AI image checker detect every AI generator?',
    a: 'No. No AI generated image detector can reliably identify every generator. The distilled Vision Transformer model used here was trained on Open Images alongside Midjourney and Stable Diffusion datasets, so newer architectures (such as Flux, DALL-E 3, or Midjourney v6+) may produce lower confidence or inconclusive scores.',
  },
  {
    q: 'Are AI image detector results always accurate?',
    a: 'No. Automated detecting of AI generated images produces probabilistic estimates, not certainty. False positives (real photos flagged as AI) and false negatives (AI images marked as real) can occur, especially after editing or re-saving.',
  },
  {
    q: 'Can an AI detector identify AI-generated artwork?',
    a: 'The underlying model evaluates visual features across photographs and synthetic imagery from Midjourney and Stable Diffusion. However, heavily stylized digital illustrations, 3D renders, and hand-painted artwork share traits with synthetic images, so AI art detector results on illustrations should be interpreted cautiously.',
  },
  {
    q: 'Does image compression affect AI detection?',
    a: 'Yes. Heavy JPEG compression, social-media re-encoding (WhatsApp, Instagram, X), resizing, and screenshots strip fine pixel-level textures that models rely on. Resized or compressed files are more likely to return inconclusive or less reliable estimates.',
  },
  {
    q: 'Can an image detector identify edited photos?',
    a: 'Standard binary AI vs. real classifiers score the entire resized 224×224 frame at once rather than localizing Photoshop edits or AI inpainting. Heavily retouched camera photos (strong skin smoothing, HDR filters, or AI sky replacement) can trigger mixed signals.',
  },
  {
    q: 'Is an AI detection score proof that an image is fake?',
    a: 'No. An AI detection score is an uncalibrated neural model estimate, never definitive legal, journalistic, or forensic proof of whether an image is AI-generated or authentic.',
  },
];

const SPECS = [
  {
    label: 'Detection Engine',
    value: 'onnx-community/ai-image-detect-distilled-ONNX (Distilled ViT, 11.8M params, 8-bit quantized ONNX)',
  },
  {
    label: 'Model License & Runtime',
    value: 'MIT License • Runs locally via Transformers.js / ONNX Runtime Web in a browser Web Worker',
  },
  {
    label: 'Supported Formats',
    value: 'JPEG, JPG, PNG, WebP (validated via binary file signatures, up to 25 MB & 8192×8192px)',
  },
  {
    label: 'Privacy Architecture',
    value: '100% Client-Side. Your images are never uploaded to our servers or third-party APIs.',
  },
];

const RELATED = [
  {
    slug: 'image-metadata-viewer',
    name: 'EXIF Metadata Viewer',
    shortDesc: 'Inspect camera model, software tags, and GPS metadata locally.',
  },
  {
    slug: 'image-compressor',
    name: 'Target KB Image Compressor',
    shortDesc: 'Compress JPEG/PNG images to exact KB sizes inside your browser.',
  },
  {
    slug: 'image-converter',
    name: 'Image Format Converter',
    shortDesc: 'Convert between WebP, PNG, and JPG without server uploads.',
  },
];

export default function AiDetectorSeoContent() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://toolsfortools.in';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'ToolsforTools AI Image Detector',
        url: `${siteUrl}/tools/ai-image-detector`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Web browser (Chrome, Safari, Firefox, Edge)',
        browserRequirements: 'Requires modern web browser with WebAssembly and Web Workers enabled',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Photo & Image',
            item: `${siteUrl}/?category=image`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'AI Image Detector',
            item: `${siteUrl}/tools/ai-image-detector`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <section
      className={styles.seoSection}
      aria-label="AI Image Detector guide, methodology, limitations and FAQs"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* How to Use */}
      <div>
        <div className={styles.blockHeader}>
          <div className={styles.eyebrow}>Step-by-Step Guide</div>
          <h2 className={styles.heading2}>How to Use the AI Image Detector</h2>
        </div>
        <div className={styles.stepsGrid}>
          <div className={styles.stepCard}>
            <span className={styles.stepBadge}>1</span>
            <h3 className={styles.stepTitle}>Select or Drop Your Image</h3>
            <p className={styles.bodyText}>
              Upload a JPEG, JPG, PNG, or WebP file (up to 25 MB). The tool inspects actual binary
              file signatures locally to verify image integrity before scanning.
            </p>
          </div>
          <div className={styles.stepCard}>
            <span className={styles.stepBadge}>2</span>
            <h3 className={styles.stepTitle}>Click &ldquo;Analyze Image&rdquo;</h3>
            <p className={styles.bodyText}>
              On your first scan, your browser fetches the open-source quantized ONNX model weights
              (~15 MB) and caches them locally. Your image stays inside your device memory.
            </p>
          </div>
          <div className={styles.stepCard}>
            <span className={styles.stepBadge}>3</span>
            <h3 className={styles.stepTitle}>Review the Classification Result</h3>
            <p className={styles.bodyText}>
              Inspect whether the neural classifier leans toward Likely AI-generated, Likely
              human-created or camera-originated, or Inconclusive based on calibrated score bands.
            </p>
          </div>
          <div className={styles.stepCard}>
            <span className={styles.stepBadge}>4</span>
            <h3 className={styles.stepTitle}>Verify With Context &amp; Reset</h3>
            <p className={styles.bodyText}>
              Read the limitation notes alongside the score. When finished, click Reset to clear the
              preview and revoke temporary browser memory immediately.
            </p>
          </div>
        </div>
      </div>

      {/* How Does AI Image Detection Work? */}
      <div className={styles.proseCard}>
        <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
          <div className={styles.eyebrow}>Neural Architecture</div>
          <h2 className={styles.heading2}>How Does AI Image Detection Work?</h2>
        </div>
        <p className={styles.bodyText}>
          Instead of relying on filename guesses or stripping EXIF camera tags (which social networks
          routinely erase), this free AI image detector runs a Distilled Vision Transformer model (
          <code>onnx-community/ai-image-detect-distilled-ONNX</code>) inside a background browser
          Web Worker.
        </p>
        <p className={styles.bodyText}>
          The model resizes the image to a 224×224 RGB patch grid and evaluates learned spatial and
          textural patterns distilled from classifiers trained on Google Open Images versus
          Midjourney and Stable Diffusion outputs. It returns raw class scores for{' '}
          <strong>fake</strong> (synthetic/AI) and <strong>real</strong> (human/camera) without
          sending your photo to an external server.
        </p>
      </div>

      {/* AI Image Detector vs AI Photo Detector */}
      <div className={styles.proseCard}>
        <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
          <div className={styles.eyebrow}>Terminology Explained</div>
          <h2 className={styles.heading2}>AI Image Detector vs AI Photo Detector</h2>
        </div>
        <p className={styles.bodyText}>
          Users search for tools using phrases such as <strong>AI image detector</strong>,{' '}
          <strong>AI photo detector</strong>, <strong>AI image checker</strong>,{' '}
          <strong>AI photo checker</strong>, and <strong>image AI detector</strong>. In practice,
          these terms describe the same goal: checking if an image is AI generated online.
        </p>
        <p className={styles.bodyText}>
          While the labels are often used interchangeably, underlying detectors differ significantly
          in training datasets. Some models focus purely on photorealistic portraits, whereas
          general Vision Transformer models evaluate broader visual textures found in synthetic
          scenes and generated imagery.
        </p>
      </div>

      {/* How to Understand Your AI Detection Results */}
      <div className={styles.proseCard}>
        <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
          <div className={styles.eyebrow}>Interpreting Scores</div>
          <h2 className={styles.heading2}>How to Understand Your AI Detection Results</h2>
        </div>
        <p className={styles.bodyText}>
          When you check if an image is AI generated, the model outputs raw softmax confidence scores
          that reflect pattern similarity to its training data — not an absolute mathematical
          probability. To prevent overconfident misinterpretation, we group outputs into three
          transparent categories:
        </p>
        <ul className={styles.bulletList}>
          <li>
            <strong>Likely AI-generated (Model Score ≥ 72% AI):</strong> Visual features strongly
            resemble synthetic textures seen in the model&apos;s AI training distribution.
          </li>
          <li>
            <strong>
              Likely human-created or camera-originated (Model Score ≥ 72% Real):
            </strong>{' '}
            Visual features align closely with natural photography in the training set.
          </li>
          <li>
            <strong>Inconclusive / Cannot confidently determine (Mixed Scores):</strong> Signals
            are ambiguous (often caused by heavy editing, cropping, compression, or unseen
            generators).
          </li>
        </ul>
      </div>

      {/* Can AI Image Detectors Be Wrong? */}
      <div className={styles.proseCard}>
        <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
          <div className={styles.eyebrow}>Limitations &amp; Edge Cases</div>
          <h2 className={styles.heading2}>Can AI Image Detectors Be Wrong?</h2>
        </div>
        <p className={styles.bodyText}>
          Yes. Every AI generated photo checker can produce both <strong>false positives</strong>{' '}
          (flagging a genuine photograph as synthetic) and <strong>false negatives</strong>{' '}
          (missing an AI-generated image). Common reasons include:
        </p>
        <ul className={styles.bulletList}>
          <li>
            <strong>Image compression &amp; resizing:</strong> Social platforms (WhatsApp,
            Instagram, Facebook) re-compress uploads, removing subtle high-frequency artifacts.
          </li>
          <li>
            <strong>Newer AI generators:</strong> Models trained on Midjourney and Stable Diffusion
            datasets may struggle with newer diffusion architectures or post-processed AI outputs.
          </li>
          <li>
            <strong>Heavy photo editing:</strong> Aggressive filters, beauty smoothing, HDR tone
            mapping, or compositing can make real camera shots look synthetic to a classifier.
          </li>
          <li>
            <strong>224×224 input downscaling:</strong> Fine details in very high-resolution photos
            are compressed during neural preprocessing.
          </li>
        </ul>
      </div>

      {/* Can the Detector Identify AI Art and Illustrations? */}
      <div className={styles.proseCard}>
        <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
          <div className={styles.eyebrow}>Artwork Scope</div>
          <h2 className={styles.heading2}>Can the Detector Identify AI Art and Illustrations?</h2>
        </div>
        <p className={styles.bodyText}>
          This AI generated image checker was distilled from classifiers trained on Midjourney and
          Stable Diffusion outputs alongside real-world Open Images, meaning it can often surface
          synthetic patterns in AI-generated digital scenes. However, dedicated{' '}
          <strong>AI art detector</strong> and <strong>AI artwork detector</strong> tasks on
          hand-drawn digital paintings, anime, vector graphics, or 3D renders are inherently harder
          because genuine human digital illustrations share smooth gradients and stylized lighting
          with AI artwork. Treat scores on non-photographic art strictly as an early signal rather
          than verification.
        </p>
      </div>

      {/* Technical Specifications */}
      <div>
        <div className={styles.blockHeader}>
          <div className={styles.eyebrow}>Verified Architecture</div>
          <h2 className={styles.heading2}>Supported Formats &amp; Technical Specifications</h2>
        </div>
        <div className={styles.specsGrid}>
          {SPECS.map((spec) => (
            <div key={spec.label} className={styles.specCard}>
              <div className={styles.specLabel}>{spec.label}</div>
              <div className={styles.specValue}>{spec.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div>
        <div className={styles.blockHeader}>
          <div className={styles.eyebrow}>Common Questions</div>
          <h2 className={styles.heading2}>Frequently Asked Questions</h2>
        </div>
        <div className={styles.faqList}>
          {FAQS.map((faq) => (
            <div key={faq.q} className={styles.faqItem}>
              <h3 className={styles.faqQ}>
                <span className={styles.faqQMark}>Q:</span>
                <span>{faq.q}</span>
              </h3>
              <p className={styles.bodyText}>{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Related Tools */}
      <div>
        <div className={styles.blockHeader}>
          <div className={styles.eyebrow}>Explore More</div>
          <h2 className={styles.heading2}>Related Image Verification &amp; Editing Tools</h2>
        </div>
        <div className={styles.relatedGrid}>
          {RELATED.map((rel) => (
            <Link key={rel.slug} href={`/tools/${rel.slug}`} className={styles.relatedCard}>
              <div className={styles.relatedTitle}>
                <span>{rel.name}</span>
                <span className={styles.relatedArrow}>→</span>
              </div>
              <p className={styles.bodyText}>{rel.shortDesc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
