import React, { useState, useRef, FormEvent } from 'react';
import { BsLinkedin } from 'react-icons/bs';
import ReactGA from 'react-ga4';
import FadeInView from './FadeInView';
import "./styles/Contact.css";

interface FormData {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

const Contact = () => {
  const socialID = process.env.NEXT_PUBLIC_SOCIAL_ID || "";
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitStatus('loading');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error((await res.json()).error || 'Send failed');
      }

      ReactGA.event({ category: 'Contact', action: 'form_submit', label: 'success' });
      setSubmitStatus('success');
      setStatusMessage('Message sent successfully! I\'ll get back to you soon.');
      setFormData({ name: '', email: '', message: '' });

      setTimeout(() => {
        setSubmitStatus('idle');
        setStatusMessage('');
      }, 5000);

    } catch (error) {
      ReactGA.event({ category: 'Contact', action: 'form_submit', label: 'error' });
      setSubmitStatus('error');
      setStatusMessage('Failed to send message. Please try again or contact me via LinkedIn.');

      setTimeout(() => {
        setSubmitStatus('idle');
        setStatusMessage('');
      }, 5000);
    }
  };

  return (
    <div className="contact-section">
      <div className="contact-content">
        <FadeInView>
          <div className="section-header">
            <h2 className="title">Let's Touch Base</h2>
            <p className="description">Feel free to get in touch with me. I'd love to hear from you!</p>
          </div>
        </FadeInView>

        <FadeInView delay={0.15}>
        <div className="contact-container">
          <form ref={formRef} onSubmit={handleSubmit} className="contact-form" noValidate>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                aria-required="true"
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={errors.name ? 'name-error' : undefined}
                disabled={submitStatus === 'loading'}
              />
              {errors.name && <span id="name-error" className="error-message" role="alert">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
                aria-required="true"
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={errors.email ? 'email-error' : undefined}
                disabled={submitStatus === 'loading'}
              />
              {errors.email && <span id="email-error" className="error-message" role="alert">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your message..."
                rows={5}
                aria-required="true"
                aria-invalid={errors.message ? 'true' : 'false'}
                aria-describedby={errors.message ? 'message-error' : undefined}
                disabled={submitStatus === 'loading'}
              />
              {errors.message && <span id="message-error" className="error-message" role="alert">{errors.message}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary submit-btn"
              disabled={submitStatus === 'loading'}
            >
              {submitStatus === 'loading' ? (
                <>
                  <span className="spinner"></span>
                  Sending...
                </>
              ) : (
                'Send Message'
              )}
            </button>

            {statusMessage && (
              <div className={`status-message ${submitStatus}`} role="status">
                {statusMessage}
              </div>
            )}
          </form>

          <div className="social-links">
            <p>Or connect with me on</p>
            <button
              className="linkedin-btn"
              onClick={() => {
                ReactGA.event({ category: 'Social', action: 'linkedin_click', label: 'Contact Section' });
                window.open(socialID, '_blank');
              }}
              aria-label="Connect on LinkedIn"
            >
              <BsLinkedin size={20} />
              LinkedIn
            </button>
          </div>
        </div>
        </FadeInView>
      </div>
    </div>
  )
}

export default Contact;
