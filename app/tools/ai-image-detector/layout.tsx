import type { Metadata } from 'next';
import AiDetectorSeoContent from './AiDetectorSeoContent';

export const metadata: Metadata = {
  title: 'AI Image Detector Online – Check AI-Generated Photos | ToolsforTools',
  description:
    'Use our AI image detector to check whether a photo may be AI-generated. Upload an image, review the detection result and understand its limitations.',
  alternates: {
    canonical: 'https://toolsfortools.in/tools/ai-image-detector',
  },
  openGraph: {
    title: 'AI Image Detector Online – Check AI-Generated Photos | ToolsforTools',
    description:
      'Use our AI image detector to check whether a photo may be AI-generated. Upload an image, review the detection result and understand its limitations.',
    url: 'https://toolsfortools.in/tools/ai-image-detector',
    siteName: 'ToolsforTools',
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/logo-light.png', width: 1504, height: 704, alt: 'ToolsforTools AI Image Detector' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Image Detector Online – Check AI-Generated Photos | ToolsforTools',
    description:
      'Use our AI image detector to check whether a photo may be AI-generated. Upload an image, review the detection result and understand its limitations.',
    images: ['/logo-light.png'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AiDetectorSeoContent />
    </>
  );
}
