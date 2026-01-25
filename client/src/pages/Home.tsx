import { Link } from 'react-router-dom';
import './Home.scss';

import { useGetUserProfile } from '../hooks/useUser';

const Hero = () => {
    const { data: user } = useGetUserProfile();

    return (
        <section className="hero-section">
            <h1>Your Trusted AI<br />Medical Companion</h1>
            <p>
                Decode your lab reports, organize your medical history, and gain personalized insights instantly. MedInsight bridges the gap between complex medical data and your peace of mind.
            </p>
            <div className="cta-group">
                {user ? (
                    <>
                        <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
                        <Link to="/upload" className="btn btn-secondary">Upload Report</Link>
                    </>
                ) : (
                    <>
                        <Link to="/signup" className="btn btn-primary">Get Started Free</Link>
                        <Link to="/login" className="btn btn-secondary">Log In</Link>
                    </>
                )}
            </div>
        </section>
    );
};

const Features = () => (
    <section className="features-section">
        <h2>Why Choose MedInsight?</h2>
        <div className="features-grid">
            <div className="feature-card">
                <div className="icon">🧠</div>
                <h3>Instant Analysis</h3>
                <p>AI-powered interpretation of your blood tests and lab reports in seconds. Know exactly what those numbers mean.</p>
            </div>
            <div className="feature-card">
                <div className="icon">🔒</div>
                <h3>Bank-Grade Security</h3>
                <p>Your health data is encrypted and private. We adhere to strict privacy standards to keep your information safe.</p>
            </div>
            <div className="feature-card">
                <div className="icon">📂</div>
                <h3>Smart Archives</h3>
                <p>Never lose a report again. Upload and organize your medical history in one searchable, secure digital vault.</p>
            </div>
        </div>
    </section>
);

const Limitations = () => (
    <section className="limitations-section">
        <h2>Important Disclaimers</h2>
        <div className="limitations-list">
            <div className="limitation-item">
                <span className="icon">⚠️</span>
                <span>Not a substitute for professional medical advice</span>
            </div>
            <div className="limitation-item">
                <span className="icon">⚠️</span>
                <span>We do not provide diagnosis or treatment</span>
            </div>
            <div className="limitation-item">
                <span className="icon">⚠️</span>
                <span>In emergencies, always call your local emergency number</span>
            </div>
        </div>
    </section>
);

const FAQ = () => (
    <section className="faq-section">
        <h2>Common Questions</h2>
        <div className="faq-grid">
            <div className="faq-item">
                <h3>Is my data shared?</h3>
                <p>No. Your medical data is private and is not sold to third parties.</p>
            </div>
            <div className="faq-item">
                <h3>Can I upload any file format?</h3>
                <p>We support PDF and image formats (JPG, PNG) for lab reports.</p>
            </div>
            <div className="faq-item">
                <h3>Is it free?</h3>
                <p>MedInsight offers a free tier for basic analysis. Premium features coming soon.</p>
            </div>
            <div className="faq-item">
                <h3>How accurate is the AI?</h3>
                <p>Our AI is trained on vast medical datasets to provide general explanations, but it does not replace a doctor's opinion.</p>
            </div>
        </div>
    </section>
);

const Footer = () => (
    <footer className="home-footer">
        <p>&copy; {new Date().getFullYear()} MedInsight. All rights reserved.</p>
    </footer>
);

const Home = () => {
    return (
        <div className="home-page">
            <Hero />
            <Features />
            <Limitations />
            <FAQ />
            <Footer />
        </div>
    );
};

export default Home;
