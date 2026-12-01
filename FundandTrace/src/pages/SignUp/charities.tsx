import Link from "next/link";
import React, { useEffect, useCallback } from "react";
import styled from "styled-components";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectAuthStateState } from "../../../store/slices/authSlice";
import { useRouter } from "next/router";
import Spinner from "../../components/composed/spinner/Spinner";
import { toast } from "../../../store/slices/ToastSlice";
import axios from "axios";
import TermsModal from "../../components/composed/Modal/DefaultModal/TermsModal";
import Layout from "../../components/Layout";
import AuthShell from "../../components/auth/AuthShell";
import { uploadImage } from "../../components/helperFunctions/helperFunctions";
import { useAppDispatch } from "./../../../store/hooks";
import {
  getAllCountries as locationGetAllCountries,
  getStates as locationGetStates,
  getCountries as locationGetCountries,
} from "../../components/helperFunctions/locationFunctions";
import { getApiBaseUrl } from "../../utils/api";
import { useRehydrated } from "../../hooks/useRequireAuth";

interface CharityForm {
  charityName: string;
  alsoKnownAs: string;
  registrationNumber: string;
  website: string;
  publicEmail: string;
  publicInfo: string;
  logo: string;
  sector: string[];
}

interface CountryOption {
  name: string;
  phone_code: string;
  href: { flag: string };
  states: string[];
}

interface StateOption {
  name: string;
}

interface UploadedFileInfo {
  original_filename?: string;
  format?: string;
}

export default function StepOne() {
  const [email, setEmail] = useState("");
  // Registry used to verify the charity: UK Charity Commission, US IRS (EIN),
  // or manual review by our team for countries without a public registry API.
  const [registryCountry, setRegistryCountry] = useState("GB");
  const [fName, setFName] = useState("");
  const [lName, setLName] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [city, setCity] = useState("Benin City");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPassWordError, setConfirmPasswordError] = useState(false);
  const dispatch = useAppDispatch();
  const { authenticated } = useSelector(selectAuthStateState);
  const rehydrated = useRehydrated();
  const router = useRouter();
  const [states, setStates] = useState<StateOption[]>([]);
  const [allStates, setAllStates] = useState<StateOption[]>([]);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [allCountries, setAllCountries] = useState<CountryOption[]>([]);
  const [phones, setPhones] = useState<CountryOption[]>([]);
  const [subscription, setSubscription] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [agree, setAgree] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);
  const [showCountries, setShowCountries] = useState(false);
  const [showStates, setShowStates] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [selectedPhone, setSelectedPhone] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [flag, setFlag] = useState("");
  const [charity, setCharity] = useState<CharityForm>({
    charityName: "",
    alsoKnownAs: "",
    registrationNumber: "",
    website: "",
    publicEmail: "",
    publicInfo: "",
    logo: "",
    sector: [],
  });
  const [charityError, setCharityError] = useState<
    Record<keyof CharityForm, boolean>
  >({
    charityName: false,
    alsoKnownAs: false,
    registrationNumber: false,
    website: false,
    publicEmail: false,
    publicInfo: false,
    logo: false,
    sector: false,
  });
  const [passwordBorderError, setPasswordBorderError] = useState(false);
  const [confirmPasswordBorderError, setConfirmPasswordBorderError] =
    useState(false);
  const [emailError, setEmailError] = useState(false);
  const [fNameError, setFNameError] = useState(false);
  const [lNameError, setLNameError] = useState(false);
  const [countryError, setCountryError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [cityError, setCityError] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [signingUp, setSigningUp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<UploadedFileInfo | null>(
    null,
  );

  const checkForEmptyFields = () => {
    let updatedState: Partial<Record<keyof CharityForm, boolean>> = {};
    for (let value in charity) {
      const key = value as keyof CharityForm;
      if (!charity[key] || !charity[key].length) {
        updatedState[key] = true;
      }
    }
    setCharityError({ ...charityError, ...updatedState });
    !email && setEmailError(true);
    !fName && setFNameError(true);
    !lName && setLNameError(true);
    !country && setCountryError(true);
    !phone && setPhoneError(true);
    !city && setCityError(true);
    !code && setCodeError(true);
    !password && setPasswordBorderError(true);
    !confirmPassword && setConfirmPasswordBorderError(true);
  };

  const handleSubmit = async () => {
    try {
      checkForEmptyFields();
      if (
        email &&
        fName &&
        lName &&
        country &&
        phone &&
        city &&
        password &&
        password.length >= 8 &&
        confirmPassword &&
        agree &&
        code
      ) {
        setSigningUp(true);
        setConfirmPasswordError(false);
        const data = {
          email: email,
          password,
          phone: phone,
          firstName: fName,
          lastName: lName,
          country: country,
          city: city,
          code: code,
          charity: charity,
        };

        if (confirmPassword == password) {
          try {
            const charityCheck = await axios.get(
              `${getApiBaseUrl()}/api/charities/charity/checkCharity/${encodeURIComponent(
                charity.registrationNumber.trim(),
              )}?country=${registryCountry}`,
            );

            if (charityCheck.data) {
              const res = await axios.post(
                getApiBaseUrl() + "/api/auth/signup/charity",
                data,
              );

              res && setSigningUp(false);
              res &&
                router.push({
                  pathname: "/SignUp/stepTwo",
                  query: { email: email },
                });
            }
          } catch (error) {
            setError("Unable to verify charity");
            setSigningUp(false);
            dispatch(toast(true, "Error when verifying charity", "error"));
          }
        } else {
          setConfirmPasswordError(true);
        }
      } else {
        dispatch(toast(true, "Please Fill in the mandatory fields", "error"));
      }
    } catch (error) {
      setError("Unable to create charity account");
      setSigningUp(false);
    }
  };

  useEffect(() => {
    rehydrated && authenticated && router.push("/");
  }, [rehydrated, authenticated, router]);

  const getStates = useCallback(async () => {
    try {
      const data = await locationGetStates(country);
      setStates(data);
      setAllStates(data);
    } catch (err) {
      dispatch(
        toast(true, "Unable to load states. Please try again.", "error"),
      );
    }
  }, [country, dispatch]);

  const getCountries = useCallback(async () => {
    try {
      const response = await locationGetCountries();
      if (response?.country_name) {
        setCountry(response.country_name);
        setCode("+" + response.calling_code);
        setFlag(response.flag);
      }
    } catch (error) {
      dispatch(toast(true, "Unable to detect your location.", "error"));
    }
  }, [dispatch]);

  const getAllCountries = useCallback(async () => {
    try {
      const data = await locationGetAllCountries();
      setAllCountries(data);
      setPhones(data);
      setCountries(data);
    } catch (error) {
      dispatch(
        toast(true, "Unable to load countries. Please try again.", "error"),
      );
    }
  }, [dispatch]);

  useEffect(() => {
    getAllCountries();
    getCountries();
  }, [getAllCountries, getCountries]);

  const handlePhoneSearch = useCallback(() => {
    setPhones(
      allCountries?.filter((phone) =>
        phone?.name?.toLowerCase().includes(selectedPhone?.toLowerCase()),
      ),
    );
  }, [allCountries, selectedPhone]);

  useEffect(() => {
    handlePhoneSearch();
  }, [selectedPhone, handlePhoneSearch]);

  const handleCountrySearch = useCallback(() => {
    setCountries(
      allCountries?.filter((country) =>
        country?.name?.toLowerCase().includes(selectedCountry?.toLowerCase()),
      ),
    );
  }, [allCountries, selectedCountry]);

  useEffect(() => {
    handleCountrySearch();
  }, [selectedCountry, handleCountrySearch]);

  const handleStateSearch = useCallback(() => {
    setStates(
      allStates?.filter((State) =>
        State?.name?.toLowerCase().includes(selectedState?.toLowerCase()),
      ),
    );
  }, [allStates, selectedState]);

  useEffect(() => {
    handleStateSearch();
  }, [selectedState, handleStateSearch]);

  useEffect(() => {
    country && getStates();
  }, [country, getStates]);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setLoading(true);
      const file = e.target.files![0];
      const res = await uploadImage(file);
      res &&
        setCharity({
          ...charity,
          logo: res?.url?.data?.secure_url,
        });

      setLoading(false);
      res && setSelectedFile(res?.url?.data);
      res && setCharityError({ ...charityError, logo: false });
    } catch (error) {
      setLoading(false);
      dispatch(
        toast(true, "Unable to upload the logo. Please try again.", "error"),
      );
    }
  };

  return (
    <Layout
      title="Fund&Trace | Sign Up"
      description="Sign Up to Fund&Trace, The leading fundraising platform"
    >
      <AuthShell
        switchText="Already have an account?"
        switchHref="/SignUp/SignIn"
        switchLabel="Sign in"
      >
        <Wrapper className="ft-auth">
          {error && (
            <div className="error text-center">
              <p className="my-4 text-danger">{error}</p>
            </div>
          )}
          <article className="d-flex flex-column  mx-auto">
            <h1>Register your charity</h1>
            <p className="ft-auth-lead">
              We’ll check your registration before your first campaign goes
              live.
            </p>
            <section className="d-flex flex-column flex-md-row justify-content-between">
              <aside className="mb-4 mb-md-0">
                <h4 className="text-heading-medium">About the charity</h4>
                <div className="d-flex justify-content-between mb-4">
                  <div className="ft-field ft-half">
                    <label className="ft-label" htmlFor="f-charity-name">
                      Charity name
                    </label>
                    <input
                      id="f-charity-name"
                      type="text"
                      name="CharityName"
                      className={`name ${
                        charityError?.charityName ? "error" : ""
                      }`}
                      placeholder=""
                      value={charity?.charityName}
                      onChange={(e) => {
                        setCharityError({
                          ...charityError,
                          charityName: false,
                        });
                        setCharity({ ...charity, charityName: e.target.value });
                      }}
                    />
                  </div>
                  <div className="ft-field ft-half">
                    <label className="ft-label" htmlFor="f-also-known-as">
                      Also known as (optional)
                    </label>
                    <input
                      id="f-also-known-as"
                      type="text"
                      className={`name ${
                        charityError?.alsoKnownAs ? "error" : ""
                      }`}
                      placeholder=""
                      value={charity?.alsoKnownAs}
                      name="AlsoKnownAs"
                      onChange={(e) => {
                        setCharityError({
                          ...charityError,
                          alsoKnownAs: false,
                        });
                        setCharity({ ...charity, alsoKnownAs: e.target.value });
                      }}
                    />
                  </div>
                </div>

                <label htmlFor="registryCountry" className="ft-label">
                  Country of registration
                </label>
                <select
                  id="registryCountry"
                  className="form-select mb-3"
                  value={registryCountry}
                  onChange={(e) => setRegistryCountry(e.target.value)}
                >
                  <option value="GB">
                    Registered in England &amp; Wales (charity number)
                  </option>
                  <option value="US">
                    Registered in the United States (EIN)
                  </option>
                  <option value="NG">
                    Registered in Nigeria (CAC number, reviewed by our team)
                  </option>
                  <option value="KE">
                    Registered in Kenya (reviewed by our team)
                  </option>
                  <option value="GH">
                    Registered in Ghana (reviewed by our team)
                  </option>
                  <option value="OTHER">
                    Registered elsewhere (reviewed by our team)
                  </option>
                </select>
                <div className="ft-field">
                  <label className="ft-label" htmlFor="registrationNumber">
                    Registration number
                  </label>
                  <input
                    type="text"
                    name="registrationNumber"
                    id="registrationNumber"
                    placeholder=""
                    className={`email mb-4 ${
                      charityError?.registrationNumber ? "error" : ""
                    }`}
                    value={charity?.registrationNumber}
                    onChange={(e) => {
                      setCharityError({
                        ...charityError,
                        registrationNumber: false,
                      });
                      setCharity({
                        ...charity,
                        registrationNumber: e.target.value,
                      });
                    }}
                  />
                </div>
                <h4 className="text-heading-medium">Person responsible for the account</h4>
                <div className="d-flex justify-content-between mb-4">
                  <div className="ft-field ft-half">
                    <label className="ft-label" htmlFor="f-first-name">
                      First name
                    </label>
                    <input
                      id="f-first-name"
                      type="text"
                      name="firstName"
                      className={`name ${fNameError ? "error" : ""}`}
                      placeholder=""
                      value={fName}
                      onChange={(e) => {
                        setFNameError(false);
                        setFName(e.target.value);
                      }}
                    />
                  </div>
                  <div className="ft-field ft-half">
                    <label className="ft-label" htmlFor="f-last-name">
                      Last name
                    </label>
                    <input
                      id="f-last-name"
                      type="text"
                      className={`name ${lNameError ? "error" : ""}`}
                      placeholder=""
                      value={lName}
                      name="lastName"
                      onChange={(e) => {
                        setLNameError(false);
                        setLName(e.target.value);
                      }}
                    />
                  </div>
                </div>
                <div className="ft-field">
                  <label className="ft-label" htmlFor="email">
                    Email address
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    placeholder=""
                    className={`email mb-4 ${emailError ? "error" : ""}`}
                    value={email}
                    onChange={(e) => {
                      setEmailError(false);
                      setEmail(e.target.value);
                    }}
                  />
                </div>

                <p className="ft-label" id="where-label">Country and state or city</p>
            <div className="d-flex justify-content-between mb-4 w-100" role="group" aria-labelledby="where-label">
                  <Select
                    className={`name d-flex align-items-center justify-content-between ${
                      countryError ? "error" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setShowCountries(!showCountries)}
                      className="ft-plain w-100 d-flex align-items-center justify-content-between"
                      style={{
                        border: "none",
                        minWidth: "100%",
                        borderStyle: "none",
                        boxShadow: "none",
                        outline: "none",
                        background: "white",
                        height: "48px",
                        padding: 0,
                      }}
                    >
                      <p
                        className="mb-0 value"
                        style={{
                          fontWeight: !country ? 300 : "",
                          opacity: !country ? 0.9 : 1,
                          fontSize: !country ? 14 : 16,
                        }}
                      >
                        {country ? country : "Country"}
                      </p>
                      <img
                        src="/images/icons/dropdown.svg"
                        width={13}
                        height={8}
                        className="pt-0 ml-2"
                        alt="dropdown"
                      />
                    </button>

                    {showCountries && (
                      <div
                        onClick={() => setShowCountries(false)}
                        className="overlay"
                      ></div>
                    )}
                    {showCountries && (
                      <div className="dropdown bg-white">
                        <input
                          type="search"
                          autoFocus={true}
                          placeholder="Search"
                          autoComplete="new-password"
                          value={selectedCountry}
                          onChange={(e) => setSelectedCountry(e.target.value)}
                          style={{
                            position: "sticky",
                            top: 0,
                            width: "100%",
                            border: "none",
                            outline: "none",
                            background: "#E5E5E5",
                          }}
                          className="py-1 px-2"
                        />
                        <p
                          className="options py-3 mb-0 px-2"
                          onClick={() => {
                            setShowCountries(false);
                            setCountry("");
                            setStates([]);
                          }}
                          role="button"
                        >
                          Country
                        </p>
                        {countries.map((country, i) => (
                          <p
                            className="options mb-0 px-2 py-3"
                            key={i}
                            onClick={() => {
                              setCountry(country?.name);
                              setCountryError(false);
                              setShowCountries(false);
                              setCity("");
                            }}
                            role="button"
                          >
                            {country?.name}
                          </p>
                        ))}
                      </div>
                    )}
                  </Select>

                  <Select
                    className={`d-flex align-items-center justify-content-between name ${
                      cityError ? "error" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="ft-plain d-flex align-items-center justify-content-between"
                      onClick={() => setShowStates(!showStates)}
                      style={{
                        border: "none",
                        minWidth: "100%",
                        borderStyle: "none",
                        boxShadow: "none",
                        outline: "none",
                        background: "white",
                        height: "48px",
                        padding: 0,
                      }}
                    >
                      <p
                        className="mb-0 value"
                        style={{
                          fontWeight: !city ? 300 : "",
                          opacity: !city ? 0.9 : 1,
                          fontSize: !city ? 14 : 16,
                        }}
                      >
                        {city ? city : "State/City"}
                      </p>
                      <img
                        src="/images/icons/dropdown.svg"
                        width={13}
                        height={8}
                        className="pt-0 ml-2"
                        alt="dropdown"
                      />
                    </button>

                    {showStates && (
                      <div
                        onClick={() => setShowStates(false)}
                        className="overlay"
                      ></div>
                    )}
                    {showStates && (
                      <div className="dropdown bg-white">
                        <input
                          type="search"
                          autoFocus={true}
                          placeholder="Search"
                          autoComplete="new-password"
                          value={selectedState}
                          onChange={(e) => setSelectedState(e.target.value)}
                          style={{
                            position: "sticky",
                            top: 0,
                            width: "100%",
                            border: "none",
                            outline: "none",
                            background: "#E5E5E5",
                          }}
                          className="py-1 px-2"
                        />
                        <p
                          className="options py-3 mb-0 px-2"
                          onClick={() => {
                            setShowStates(false);
                            setCity("");
                          }}
                          role="button"
                        >
                          State/City
                        </p>
                        {states.map((state, i) => (
                          <p
                            className="options py-3 mb-0 px-2"
                            key={i}
                            onClick={(e) => {
                              setCity(state?.name);
                              setCityError(false);
                              setShowStates(false);
                            }}
                            role="button"
                          >
                            {state?.name}
                          </p>
                        ))}
                      </div>
                    )}
                  </Select>
                </div>

                <label className="ft-label" htmlFor="phone">Phone number</label>

                <div
                  style={{ position: "relative", paddingRight: 0 }}
                  className="w-100 d-flex align-items-center mb-4 name"
                >
                  <Select
                    className={`d-flex align-items-center ${
                      codeError ? "error" : ""
                    }`}
                    style={{
                      background: "white",
                      position: "static",
                      width: "max-content",
                      paddingRight: 10,
                      height: "30px",
                      top: "0",
                      left: 20,
                      borderRight: "0.5px solid #c4c4c4",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setShowPhone(!showPhone)}
                      className="ft-plain d-flex align-items-center"
                      style={{
                        border: "none",
                        minWidth: "100%",
                        borderStyle: "none",
                        boxShadow: "none",
                        outline: "none",
                        background: "white",
                        height: "48px",
                        padding: 0,
                        width: "max-content",
                      }}
                    >
                      <div
                        className="d-flex align-items-center value"
                        style={{
                          fontWeight: !code ? 300 : "",
                          opacity: !code ? 0.9 : 1,
                          fontSize: !code ? 14 : 16,
                        }}
                      >
                        {flag && (
                          <img src={flag} alt="" width={15} className="mr-2" />
                        )}
                        <p className="mb-0 ">{code ? code : "Phone"}</p>
                      </div>
                      <img
                        src="/images/icons/dropdown.svg"
                        width={13}
                        height={8}
                        className="pt-0 ml-2"
                        alt="dropdown"
                      />
                    </button>
                    {showPhone && (
                      <div
                        onClick={() => setShowPhone(false)}
                        className="overlay"
                      ></div>
                    )}
                    {showPhone && (
                      <>
                        <div className="dropdown bg-white">
                          <input
                            type="search"
                            autoFocus={true}
                            placeholder="Search by country"
                            autoComplete="new-password"
                            value={selectedPhone}
                            onChange={(e) => {
                              setSelectedPhone(e.target.value);
                            }}
                            style={{
                              position: "sticky",
                              top: 0,
                              width: "100%",
                              border: "none",
                              outline: "none",
                              background: "#E5E5E5",
                            }}
                            className="py-1 px-2"
                          />
                          <p
                            className="options py-3 mb-0 px-2"
                            onClick={() => {
                              setShowPhone(false);
                              setCode("");
                              setFlag("");
                            }}
                            role="button"
                          >
                            Phone
                          </p>
                          {phones?.map((phone, i) => (
                            <div
                              className="options py-3 mb-0 px-2 d-flex align-items-center"
                              key={i}
                              onClick={() => {
                                setCode(phone?.phone_code);
                                setCodeError(false);
                                setShowPhone(false);
                                setFlag(phone?.href?.flag);
                              }}
                              role="button"
                            >
                              <img src={phone?.href.flag} alt="" width={15} />
                              <p className="ml-2 mb-0">{phone?.phone_code}</p>
                              <p className="ml-2 mb-0">{phone?.name}</p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </Select>
                  <input
                    type="phone"
                    name="phone"
                    id="phone"
                    maxLength={10}
                    value={phone}
                    placeholder="Phone"
                    className={`email ${phoneError ? "error" : ""}`}
                    style={{ border: 0, height: "48px", outline: "none" }}
                    onChange={(e) => {
                      setPhoneError(false);
                      setPhone(e.target.value);
                    }}
                  />
                </div>
                <div className="ft-field">
                  <label className="ft-label" htmlFor="password">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    id="password"
                    value={password}
                    onChange={(e) => {
                      setPasswordBorderError(false);
                      setPassword(e.target.value);
                    }}
                    className={`email ${passwordBorderError ? "error" : ""}`}
                    placeholder=""
                  />
                </div>
                {password && password.length < 8 && (
                  <p className="text-danger mb-1 mt-1" style={{ fontSize: 12 }}>
                    Use at least 8 characters
                  </p>
                )}
                {password &&
                  !password.match(/[-!@#$%^&*()_+|~=`{}\[\]:";'<>?,.\/]/) && (
                    <p
                      className="text mb-0 mt-1 text-danger"
                      style={{ fontSize: 12 }}
                    >
                      Include at least one symbol, such as ! or #
                    </p>
                  )}
                <div className="ft-field">
                  <label className="ft-label" htmlFor="f-confirm-password">
                    Confirm password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    id="f-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPasswordBorderError(false);
                      setConfirmPassword(e.target.value);
                    }}
                    className={`email mb-1 mt-4 ${
                      confirmPasswordBorderError ? "error" : ""
                    }`}
                    placeholder=""
                  />
                </div>
                {confirmPassWordError && (
                  <p className="text-danger " style={{ fontSize: 12 }}>
                    The passwords don’t match
                  </p>
                )}
              </aside>
              <aside>
                <div>
                  <h4 className="text-heading-medium">General Info</h4>
                  <div className="d-flex justify-content-between mb-4">
                    <div className="ft-field ft-half">
                      <label className="ft-label" htmlFor="f-website-address">
                        Website
                      </label>
                      <input
                        id="f-website-address"
                        type="text"
                        name="website"
                        className={`name ${charityError?.website ? "error" : ""}`}
                        placeholder=""
                        value={charity?.website}
                        onChange={(e) => {
                          setCharityError({ ...charityError, website: false });
                          setCharity({ ...charity, website: e.target.value });
                        }}
                      />
                    </div>
                    <div className="ft-field ft-half">
                      <label
                        className="ft-label"
                        htmlFor="f-public-email-address"
                      >
                        Public email address
                      </label>
                      <input
                        id="f-public-email-address"
                        type="text"
                        className={`name ${
                          charityError?.publicEmail ? "error" : ""
                        }`}
                        placeholder=""
                        value={charity?.publicEmail}
                        name="PublicEmail"
                        onChange={(e) => {
                          setCharityError({
                            ...charityError,
                            publicEmail: false,
                          });
                          setCharity({
                            ...charity,
                            publicEmail: e.target.value,
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="mb-4">
                  <h4 className="text-heading-medium">Public Info</h4>
                  <div className="ft-field">
                    <label className="ft-label" htmlFor="publicInfo">
                      About the charity
                    </label>
                    <textarea
                      name="publicInfo"
                      id="publicInfo"
                      cols={30}
                      rows={10}
                      className={`email ${
                        charityError?.publicInfo ? "error" : ""
                      }`}
                      placeholder=""
                      value={charity?.publicInfo}
                      style={{ height: 167 }}
                      onChange={(e) => {
                        setCharityError({ ...charityError, publicInfo: false });
                        setCharity({ ...charity, publicInfo: e.target.value });
                      }}
                    ></textarea>
                  </div>
                </div>
                <div className="mb-4">
                  <h4 className="text-heading-medium">Logo</h4>
                  <label htmlFor="logo" className="d-flex align-items-center">
                    <input
                      type="file"
                      accept="image/*"
                      name="logo"
                      id="logo"
                      onChange={handleSelect}
                      style={{ display: "none" }}
                    />
                    <div
                      className={`mr-3 px-3 py-2 ${
                        charityError?.logo ? "error" : ""
                      }`}
                      style={{ background: "#F0F1FE", borderRadius: "4px" }}
                    >
                      Choose Image
                    </div>
                    {loading ? (
                      <Spinner
                        type="TailSpin"
                        width={25}
                        height={25}
                        color={"var(--color-primary)"}
                      />
                    ) : selectedFile ? (
                      `${selectedFile?.original_filename}.${selectedFile?.format}`
                    ) : (
                      "No file Chosen"
                    )}
                  </label>
                </div>
                <div>
                  <h4
                    className={`text-heading-medium ${
                      charityError?.sector ? "text-danger" : ""
                    }`}
                  >
                    Charity sector
                  </h4>
                  <div className="d-flex justify-content-between flex-wrap">
                    {[
                      "Medical",
                      "Emergency",
                      "Education",
                      "Memorail",
                      "Environment",
                      "Community Development",
                    ].map((category, i) => (
                      <label
                        key={i}
                        htmlFor={category}
                        style={{
                          width: "45%",
                          fontSize: 14,
                          fontWeight: 300,
                          color: "#514949",
                        }}
                      >
                        <input
                          type="checkbox"
                          name="categories"
                          id={category}
                          key={i}
                          className="mr-2"
                          checked={charity?.sector?.includes(category)}
                          onChange={() => {
                            setCharityError({ ...charityError, sector: false });
                            if (charity?.sector?.includes(category)) {
                              setCharity({
                                ...charity,
                                sector: charity?.sector?.filter(
                                  (selectedCategory) =>
                                    selectedCategory != category,
                                ),
                              });
                            } else {
                              setCharity({
                                ...charity,
                                sector: [...charity?.sector, category],
                              });
                            }
                          }}
                        />
                        {category}
                      </label>
                    ))}
                  </div>
                </div>
              </aside>
            </section>
            <div className="mt-4 d-flex w-100">
              <input
                type="radio"
                name="subscription"
                id="subscription1"
                checked={subscription}
                onChange={() => setSubscription(true)}
              />
              <label className="d-inline" htmlFor="subscription1">
                Yes, please opt me on to Fund&Trace emails.
              </label>
            </div>
            <div className="mt-4 d-flex w-100">
              <input
                type="radio"
                name="subscription"
                id="subscription2"
                checked={!subscription}
                onChange={() => setSubscription(false)}
              />
              <label className="d-inline" htmlFor="subscription2">
                No, thanks.
              </label>
            </div>
            <div className="mt-3 w-100 d-flex">
              <input
                type="checkbox"
                name="terms"
                id="terms"
                className="mr-3 mt-1"
                checked={agree}
                onChange={() => setAgree(!agree)}
              />
              <label htmlFor="terms" className="mb-0">
                I have read and agree to the{" "}
                <a
                  style={{
                    color: "var(--color-primary)",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                  className="mb-0"
                  href="/terms"
                  target="_blank"
                >
                  Terms of Service
                </a>
              </label>
            </div>
            <button
              className="btn mt-5 mx-auto"
              onClick={() => {
                handleSubmit();
              }}
            >
              {signingUp ? (
                <Spinner
                  type="TailSpin"
                  width={25}
                  height={25}
                  color={"white"}
                />
              ) : (
                <p className="mb-0 text-white">Continue</p>
              )}
            </button>
          </article>
          <TermsModal
            showModal={showModal}
            onModalClose={() => setShowModal(false)}
            setAgree={() => setAgree(true)}
            sendEmail={sendEmail}
            setSendEmail={() => setSendEmail(!sendEmail)}
          />
        </Wrapper>
      </AuthShell>
    </Layout>
  );
}

const Select = styled.div`
  position: relative;
  .value{
    overflow: hidden;
    whitespace: nowrap;
    max-height: 100%;

  }
  .options{
    @media screen and (max-width: 767px) {
      border-top: 1px solid #E5E5E5
    }
    background: transparent;
    &:hover {
      background: #E5E5E5;
    }
  }
  .dropdown{
    position: absolute;
    top: 110%;
     box-shadow: -2px 4px 48px rgba(50, 50, 71, 0.05),
    2px 10px 24px rgba(50, 50, 71, 0.05);
    z-index: 10000000000;
    cursor: pointer;
    width: max-content;
    max-height: 300px;
    overflow-y: scroll;
    left: -2px;
    @media screen and (max-width: 767px) {
      position: fixed;
      top: 50%;
      left: 50%;
      width: 90%;
      border-radius: 4px;
      max-width: 430px;
      max-height: 400px;
      transform: translate(-50%, -50%)
    }
  }
  .overlay{
    width: 100vw;
    height:100vh;
    position:fixed;
    z-index 1000000;
    left: 0;
    top: 0;
    @media screen and (max-width: 767px) {
      background: rgba(0,0,0,0.5)
    }
  }
`;

const Wrapper = styled.div`
  /* Fields: same look as the rest of the auth pages (.ft-input). */
  .name,
  .email {
    width: 100%;
    height: 48px;
    padding: 0 14px;
    font-size: 16px;
    color: var(--color-text-heading);
    background: var(--color-surface);
    border: 1px solid #cbd2e1;
    border-radius: 8px;
    box-sizing: border-box;
    &:focus,
    &:focus-within {
      outline: none;
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px var(--color-focus-ring);
    }
  }
  textarea.email {
    height: auto;
    min-height: 110px;
    padding: 12px 14px;
  }
  /* Two pickers side by side (country / state, code / phone). */
  .d-flex > .name {
    width: calc(50% - 6px);
  }
  .ft-field.ft-half {
    width: calc(50% - 6px);
  }
  .ft-half .name {
    width: 100%;
  }
  aside {
    width: calc(50% - 6px);
  }
  @media (max-width: 480px) {
    .d-flex.justify-content-between {
      flex-wrap: wrap;
      gap: 12px;
    }
    .d-flex > .name,
    .ft-field.ft-half,
    aside {
      width: 100%;
    }
  }
  .error {
    border-color: #b42318 !important;
  }
  input[type="radio"],
  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    margin: 3px 10px 0 0;
    flex: none;
    accent-color: var(--color-primary);
  }
  label.d-inline,
  label[for="terms"] {
    font-size: 15px;
    color: var(--color-text-body);
  }
  article > button.btn,
  .btn.mt-5 {
    width: 100%;
    min-height: 52px;
    margin-top: 24px !important;
    border-radius: 8px;
  }
`;
