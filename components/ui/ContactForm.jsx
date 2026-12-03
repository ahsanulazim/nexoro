"use client";
import { useRef, useState } from "react";
import Script from "next/script";
import { toast } from "react-toastify";
import { LuBuilding, LuMail, LuSmartphone, LuUserRound } from "react-icons/lu";
import ContactModal from "./ContactModal";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
const RECAPTCHA_ACTION = "contact_form";

const waitForGrecaptcha = (timeoutMs = 5000) =>
  new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.grecaptcha?.ready) {
      resolve(window.grecaptcha);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      if (typeof window !== "undefined" && window.grecaptcha?.ready) {
        clearInterval(interval);
        resolve(window.grecaptcha);
      } else if (Date.now() - start >= timeoutMs) {
        clearInterval(interval);
        reject(
          new Error(
            "Security verification failed to load. Please refresh the page or disable ad blockers and try again.",
          ),
        );
      }
    }, 100);
  });

const getRecaptchaToken = async () => {
  if (!RECAPTCHA_SITE_KEY) {
    throw new Error(
      "reCAPTCHA site key is not configured. Please contact the site administrator.",
    );
  }

  const grecaptcha = await waitForGrecaptcha();

  return new Promise((resolve, reject) => {
    grecaptcha.ready(async () => {
      try {
        const token = await grecaptcha.execute(RECAPTCHA_SITE_KEY, {
          action: RECAPTCHA_ACTION,
        });
        if (!token) {
          reject(new Error("Failed to generate security verification token."));
          return;
        }
        resolve(token);
      } catch (err) {
        reject(err);
      }
    });
  });
};

const ContactForm = () => {
  const sendModal = useRef();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const recaptchaToken = await getRecaptchaToken();

      const formData = {
        name: e.target.name.value,
        company: e.target.company.value,
        email: e.target.email.value,
        phone: e.target.phone.value.trim() === "" ? null : e.target.phone.value,
        message: e.target.message.value,
        recaptchaToken,
      };

      let response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE}/queries`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );

      if (response.status === 404) {
        // Fallback to legacy endpoint only if /queries route does not exist
        response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(formData),
          },
        );
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.message || "Failed to send message. Please try again.",
        );
      }

      sendModal.current.showModal();
      e.target.reset();
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
      toast.error(
        error.message || "Something went wrong. Please try again later.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {RECAPTCHA_SITE_KEY && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
          strategy="afterInteractive"
        />
      )}
      <ContactModal ref={sendModal} />
      <form className="fieldset" onSubmit={handleSubmit}>
        <h2 className="text-2xl md:text-3xl xl:text-5xl font-semibold">
          Let&apos;s Get in Touch
        </h2>
        <p className="text-gray-500 text-sm md:text-lg mb-5">
          or reach us manually at{" "}
          <a
            href="mailto:contact@nexorosolution.com"
            className="text-main font-semibold"
          >
            contact@nexorosolution.com
          </a>
        </p>
        <label className="label">Name</label>
        <label className="input xl:input-md  w-full rounded-full mb-3">
          <LuUserRound />
          <input
            type="text"
            placeholder="Name"
            name="name"
            className="grow"
            required
          />
        </label>
        <label className="label">Company Name</label>
        <label className="input xl:input-md  w-full rounded-full mb-3">
          <LuBuilding />
          <input
            type="text"
            name="company"
            placeholder="Company Name"
            className="grow"
          />
        </label>
        <label className="label">Email</label>
        <label className="input xl:input-md  w-full rounded-full mb-3">
          <LuMail />
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="grow"
            required
          />
        </label>
        <label className="label">Phone</label>
        <label className="input xl:input-md  w-full rounded-full mb-3">
          <LuSmartphone />
          <input type="tel" name="phone" placeholder="Phone" className="grow" />
        </label>
        <label className="label">Message</label>
        <textarea
          name="message"
          rows="4"
          className="textarea w-full rounded-2xl mb-5"
          placeholder="Write your query"
          required
        />

        <button
          type="submit"
          className={`btn btn-primary ${loading ? "" : "btn-nexoro-primary"} rounded-full`}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="loading loading-spinner"></span>
              loading
            </>
          ) : (
            <>Send</>
          )}
        </button>

        <p className="text-xs text-gray-500 mt-3 text-center">
          This site is protected by reCAPTCHA and the Google{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-main"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href="https://policies.google.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-main"
          >
            Terms of Service
          </a>{" "}
          apply.
        </p>
      </form>
    </>
  );
};

export default ContactForm;
