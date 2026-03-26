import { Html, Body, Container, Head, Text, Link, Section } from '@react-email/components';

interface BaseLayoutProps {
  children: React.ReactNode;
  previewText?: string;
  companyName?: string;
}

export const BaseLayout = ({
  children,
  previewText = 'Storhogna Booking',
  companyName = 'Storhogna',
}: BaseLayoutProps) => (
  <Html lang="en">
    <Head>
      <title>{companyName}</title>
      <meta name="viewport" content="width=device-width" />
    </Head>
    <Body style={styles.body}>
      <Container style={styles.container}>
        {children}
        <Section style={styles.footer}>
          <Text style={styles.footerText}>
            © {new Date().getFullYear()} {companyName}. All rights reserved.
          </Text>
          <Link href="https://storhogna.se/unsubscribe" style={styles.link}>
            Unsubscribe
          </Link>
        </Section>
      </Container>
    </Body>
  </Html>
);

const styles = {
  body: {
    backgroundColor: '#f5f5f5',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  container: {
    margin: '0 auto',
    padding: '20px',
    maxWidth: '600px',
    backgroundColor: '#ffffff',
  },
  footer: {
    marginTop: '40px',
    borderTop: '1px solid #eaeaea',
    paddingTop: '20px',
    textAlign: 'center' as const,
  },
  footerText: {
    color: '#666',
    fontSize: '12px',
  },
  link: {
    color: '#0066cc',
    textDecoration: 'none',
    fontSize: '12px',
  },
};
