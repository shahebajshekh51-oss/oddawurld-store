import { useEffect, useRef } from 'react';

const PHONE_EMAIL_CLIENT_ID = '11843495819705518534';
const PHONE_EMAIL_SCRIPT_SRC = 'https://www.phone.email/sign_in_button_v1.js';

/**
 * Official Phone.Email "Sign in With Phone" button wrapped cleanly in React.
 * Sends a REAL SMS OTP via Phone.Email and invokes `onVerified` with the phone number.
 */
export default function PhoneEmailButton({ onVerified, onError }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    // Register global listener expected by Phone.Email SDK
    window.phoneEmailListener = async (userObj) => {
      try {
        const jsonUrl = userObj?.user_json_url;
        if (!jsonUrl) {
          onError?.('Could not read verification data from Phone.Email.');
          return;
        }

        const res = await fetch(jsonUrl);
        if (!res.ok) {
          throw new Error('Failed to fetch verified phone details.');
        }
        const data = await res.json();

        const countryCode = data.user_country_code || '+91';
        const phoneNumber = data.user_phone_number || '';
        const fullPhone = phoneNumber.startsWith('+')
          ? phoneNumber
          : `${countryCode}${phoneNumber}`;
        const fullName = [data.user_first_name, data.user_last_name]
          .filter(Boolean)
          .join(' ')
          .trim();

        onVerified?.({
          phone: fullPhone,
          countryCode,
          name: fullName || `User ${phoneNumber.slice(-4) || ''}`.trim(),
          jsonUrl,
        });
      } catch (err) {
        onError?.(err?.message || 'Phone verification failed. Please try again.');
      }
    };

    // Mount fresh widget button + script
    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'pe_signin_button';
    wrapper.setAttribute('data-client-id', PHONE_EMAIL_CLIENT_ID);

    const script = document.createElement('script');
    script.src = PHONE_EMAIL_SCRIPT_SRC;
    script.async = true;

    wrapper.appendChild(script);
    container.appendChild(wrapper);

    return () => {
      if (container) container.innerHTML = '';
      delete window.phoneEmailListener;
    };
  }, [onVerified, onError]);

  return (
    <div className="w-full flex flex-col items-center justify-center">
      <div
        ref={containerRef}
        className="flex items-center justify-center min-h-[46px] w-full"
      />
    </div>
  );
}
