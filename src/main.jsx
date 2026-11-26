import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const jerseys = [
    {
        code: "rcb-red",
        image: "rcb1.jpg",
        description: "Bring the bold RCB spirit to every match."
    },
    {
        code: "csk-yellow",
        image: "chennai.jpg",
        description: "Celebrate the yellow army with a classic CSK jersey."
    },
    {
        code: "mumbai-blue",
        image: "mumbai.jpg",
        description: "Support Mumbai with a smart blue jersey."
    },
    {
        code: "team-white",
        image: "all.jpg",
        description: "A bright and comfortable cricket jersey."
    },
    {
        code: "ipl-purple",
        image: "purple.jpg",
        description: "A lightweight jersey for match-day energy."
    },
    {
        code: "gujarat-blue",
        image: "gt.jpg",
        description: "Show your support for Gujarat."
    },
    {
        code: "punjab-red",
        image: "pun.jpg",
        description: "Wear your Punjab pride."
    },
    {
        code: "lsg-blue",
        image: "lsg.jpg",
        description: "A modern LSG jersey for everyday wear."
    },
    {
        code: "hyderabad-orange",
        image: "srh.jpg",
        description: "Bring the orange energy of Hyderabad."
    },
    {
        code: "delhi-blue",
        image: "delhi.jpg",
        description: "Show your Delhi support."
    },
    {
        code: "rajasthan-pink",
        image: "rr.jpg",
        description: "Celebrate Rajasthan cricket."
    },
    {
        code: "rcb-black",
        image: "rcb.jpg",
        description: "Make a match-day statement with RCB."
    },
    {
        code: "cricket-blue",
        image: "60.jpg",
        description: "Support your favorite team."
    },
    {
        code: "all-teams",
        image: "lastt.jpg",
        description: "Celebrate the complete IPL experience."
    }
];

function Header({ showLogin = false }) {
    return (
        <header className="site-header">
            <div className="nav-wrap">
                <div className="logo">Cricketers Meet Up</div>
                <nav className="main-nav">
                    <a href="/home.html">Home</a>
                    <a href="/form.html">Register</a>
                    <a href="/jersey.html">Jersey</a>
                    {showLogin && <a href="/auth.html">Login</a>}
                </nav>
            </div>
        </header>
    );
}

function Footer() {
    return (
        <footer className="site-footer">
            <p>© 2025 Cricketers Meet Up</p>
            <nav>
                <a href="/home.html">Home</a>
                <a href="/form.html">Register</a>
                <a href="/jersey.html">Jersey</a>
            </nav>
        </footer>
    );
}

function HomePage() {
    const [accountName, setAccountName] = useState(
        localStorage.getItem("accountName") || ""
    );

    function logout() {
        localStorage.removeItem("accountName");
        setAccountName("");
        fetch("/api/logout", { method: "POST" }).catch(() => {
            window.location.reload();
        });
    }

    return (
        <>
            <Header showLogin />
            <main className="home-content">
                <section className="hero-section">
                    <h1 className="main-title">CRICKETERS MEET UP</h1>
                    <h3 className="subtitle">
                        "Celebrating Passion, Hard Work, and the Spirit of Success"
                    </h3>
                    <p className="intro-text">
                        Join us for a special cricket event where fans meet a true legend
                        and hear his story of hard work, focus, and success.
                    </p>
                    {accountName ? (
                        <div className="home-welcome">
                            <h2>Welcome, {accountName}!</h2>
                            <button className="home-login-link" onClick={logout}>Logout</button>
                        </div>
                    ) : (
                        <a className="home-login-link" href="/auth.html">Login to your account</a>
                    )}
                    <hr />
                    <h4>
                        Cricketers Meet Up is a celebration for fans, players, and dreamers.
                        Enjoy great stories and a powerful cricket experience.
                    </h4>
                    <img src="/img/ss.jpg" alt="Cricket player at the event" />
                    <img src="/img/hh.jpg" alt="Cricket player portrait" />
                    <img src="/img/hhj.jpg" alt="Cricket match moment" />
                    <h2>Be part of this journey. Be inspired. Be unstoppable.</h2>
                </section>
                <section className="media-section">
                    <iframe className="event-video" src="https://www.youtube.com/embed/Jqo1BM0TfBY" title="Cricket event video" allowFullScreen />
                    <iframe className="event-video" src="https://www.youtube.com/embed/nCTUP7-tLrU" title="Cricket inspiration video" allowFullScreen />
                </section>
                <section className="event-details">
                    <p className="event-details-label">SAVE THE DATE</p>
                    <h2>Event details</h2>
                    <div className="event-details-grid">
                        <article className="event-detail">
                            <h3>Date</h3>
                            <p>
                                <time dateTime="2027-01-01">Friday, 1 January 2027</time>
                            </p>
                        </article>
                        <article className="event-detail">
                            <h3>Time</h3>
                            <p>
                                <time dateTime="11:00">11:00 AM</time>
                                {" - "}
                                <time dateTime="17:00">5:00 PM</time>
                            </p>
                        </article>
                        <article className="event-detail">
                            <h3>Venue</h3>
                            <p>Near PVR Theatre, Velachery, Chennai</p>
                            <a
                                href="https://www.google.com/maps/search/?api=1&query=PVR+Theatre+Velachery+Chennai"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Find the area on Google Maps
                            </a>
                        </article>
                    </div>
                </section>
                <section className="expect-box">
                    <p className="expect-kicker">MATCH DAY HIGHLIGHTS</p>
                    <h2 className="expect-title">What to Expect</h2>
                    <ul className="expect-list">
                        <li>Thrilling Cricket Matches and Exciting Competitions</li>
                        <li>Powerful Team Battles and Unforgettable Performances</li>
                        <li>Fun Cricket Activities and Engaging Fan Experiences</li>
                        <li>Amazing Cricket Moments and Memorable Team Memories</li>
                    </ul>
                </section>
                <section className="schedule-section">
                    <h2>Event Schedule</h2>
                    <div className="sc">
                        <article className="ca">
                            <div className="time">10:00 AM</div>
                            <div className="sn">Opening Ceremony</div>
                            <div className="dt">Welcome address and introduction</div>
                        </article>
                        <article className="ca">
                            <div className="time">11:00 AM</div>
                            <div className="sn">Keynote by a Cricket Legend</div>
                            <div className="dt">Journey, challenges, and success story</div>
                        </article>
                        <article className="ca">
                            <div className="time">12:30 PM</div>
                            <div className="sn">Break</div>
                            <div className="dt">Refreshments and networking</div>
                        </article>
                        <article className="ca">
                            <div className="time">1:30 PM</div>
                            <div className="sn">Interactive Q&amp;A</div>
                            <div className="dt">Audience questions with the guest</div>
                        </article>
                        <article className="ca">
                            <div className="time">3:00 PM</div>
                            <div className="sn">Closing Session</div>
                            <div className="dt">Vote of thanks and photo opportunities</div>
                        </article>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}

function RegistrationPage() {
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);
    const [account, setAccount] = useState(null);
    const [registrationCount, setRegistrationCount] = useState("Loading registration count...");
    const [registrationFull, setRegistrationFull] = useState(false);

    async function updateRegistrationCount() {
        try {
            const response = await fetch("/api/registration-count");
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || "Could not read the registration count.");
            }

            setRegistrationFull(result.full);
            setRegistrationCount(
                result.full
                    ? `${result.registered} / ${result.capacity} seats registered — registration is full.`
                    : `${result.registered} / ${result.capacity} seats registered — ${result.remaining} remaining.`
            );
        } catch (countError) {
            setRegistrationCount(
                countError.message || "Registration count is currently unavailable."
            );
        }
    }

    useEffect(() => {
        async function checkLogin() {
            try {
                const response = await fetch("/api/session");
                const result = await response.json();
                if (!response.ok) {
                    window.location.href = "/auth.html";
                    return;
                }
                setAccount(result);
            } catch {
                setMessage("Could not check your login. Please try again.");
                setError(true);
            }
        }

        checkLogin();
        updateRegistrationCount();
    }, []);

    async function submitForm(event) {
        event.preventDefault();
        if (!account) return;
        const form = event.target;
        const values = new FormData(form);
        const details = {
            full_name: values.get("full_name").trim(),
            email: account.email,
            phone: values.get("phone"),
            aadhaar: values.get("aadhaar"),
            age: Number(values.get("age")),
            gender: values.get("gender"),
            pass_type: values.get("pass_type"),
            city: values.get("city"),
            terms_accepted: values.get("terms_accepted") === "yes"
        };

        try {
            const response = await fetch("/api/registrations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(details)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            setMessage(result.message);
            setError(false);
            form.reset();
            await updateRegistrationCount();
        } catch (requestError) {
            setMessage(requestError.message || "Could not reach the server.");
            setError(true);
            await updateRegistrationCount();
        }
    }

    return (
        <>
            <Header />
            {!account && (
                <p className={error ? "form-message error-message" : "form-message"} role="status">
                    {message || "Checking your login..."}
                </p>
            )}
            <section className="registration-heading">
                <h1>CRICKETERS MEET UP</h1>
                <p>Be part of a special cricket celebration. Meet the legend and celebrate the spirit of the game.</p>
                <h2>Featured Cricketers</h2>
                <ul className="cricketer-list">
                    <li>Virat Kohli</li><li>MS Dhoni</li><li>Rohit Sharma</li>
                    <li>Jasprit Bumrah</li><li>KL Rahul</li><li>Shubman Gill</li>
                </ul>
            </section>
            <main className="registration-page">
                <section className="registration-card">
                    <div className="registration-intro">
                        <p className="eyebrow">EVENT REGISTRATION</p>
                        <h1>Save your seat at the meet-up</h1>
                        <p>Complete the form below to register for the event.</p>
                        <p className="registration-capacity" role="status" aria-live="polite">
                            {registrationCount}
                        </p>
                        <div className="registration-note">
                            <strong>What you get</strong>
                            <span>Event access, a complimentary jersey, and a day with cricket fans.</span>
                        </div>
                    </div>
                    <form className="registration-form" onSubmit={submitForm}>
                        <div className="form-grid">
                            <div className="field-group field-wide">
                                <label htmlFor="full-name">Full name *</label>
                                <input
                                    id="full-name"
                                    name="full_name"
                                    autoComplete="name"
                                    minLength={3}
                                    maxLength={120}
                                    required
                                />
                            </div>
                            <div className="field-group">
                                <label htmlFor="email">Email *</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={account?.email || ""}
                                    readOnly
                                    maxLength={254}
                                    required
                                />
                            </div>
                            <div className="field-group">
                                <label htmlFor="phone">Phone *</label>
                                <input id="phone" name="phone" type="tel" pattern="[6-9][0-9]{9}" maxLength="10" required />
                            </div>
                            <div className="field-group">
                                <label htmlFor="aadhaar">Aadhaar *</label>
                                <input id="aadhaar" name="aadhaar" type="password" inputMode="numeric" pattern="[0-9]{12}" maxLength="12" required />
                            </div>
                            <div className="field-group">
                                <label htmlFor="age">Age *</label>
                                <input id="age" name="age" type="number" min="5" max="100" required />
                            </div>
                            <div className="field-group">
                                <label htmlFor="gender">Gender *</label>
                                <select id="gender" name="gender" required>
                                    <option value="">Choose one</option>
                                    <option>Male</option><option>Female</option><option>Other</option>
                                </select>
                            </div>
                            <div className="field-group">
                                <label htmlFor="pass-type">Pass *</label>
                                <select id="pass-type" name="pass_type" required>
                                    <option value="">Choose a pass</option>
                                    <option>Student Entry</option><option>Normal Entry</option><option>VIP Pass</option>
                                </select>
                            </div>
                            <div className="field-group">
                                <label htmlFor="city">City *</label>
                                <input id="city" name="city" minLength={2} maxLength={100} required />
                            </div>
                        </div>
                        <label className="terms-check">
                            <input name="terms_accepted" type="checkbox" value="yes" required />
                            <span>I agree to receive event-related updates.</span>
                        </label>
                        <div className="form-actions">
                            <button className="submit-button" type="submit" disabled={!account || registrationFull}>Complete registration</button>
                            <button className="reset-button" type="reset">Clear form</button>
                        </div>
                        <p className={error ? "form-message error-message" : "form-message"} role="status">{message}</p>
                    </form>
                </section>
            </main>
            <Footer />
        </>
    );
}

function JerseyPage() {
    const [search, setSearch] = useState("");
    const [sizes, setSizes] = useState({});
    const [jersey, setJersey] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);
    const searchText = search.toLowerCase();
    const shownJerseys = jerseys.filter(jersey =>
        jersey.code.includes(searchText) ||
        jersey.description.toLowerCase().includes(searchText)
    );

    function selectJersey(jersey) {
        setJersey(jersey);
        setMessage("");
        setError(false);
    }

    function changeSize(jerseyCode, size) {
        setSizes({
            ...sizes,
            [jerseyCode]: size
        });
    }

    async function submitOrder(event) {
        event.preventDefault();
        const form = event.target;
        const values = new FormData(form);
        const details = {
            full_name: values.get("full_name").trim(),
            phone: values.get("phone"),
            aadhaar: values.get("aadhaar"),
            jersey_code: values.get("jersey_code"),
            size: values.get("size")
        };

        try {
            const response = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(details)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            setMessage(result.message);
            setError(false);
            form.reset();
        } catch (requestError) {
            setMessage(requestError.message || "Could not reach the server.");
            setError(true);
        }
    }

    return (
        <>
            <Header />
            <main>
                <section className="jersey-intro">
                    <h1>Find your match-day jersey</h1>
                    <p>Choose a team, select your size, and place your free order.</p>
                </section>
                <div className="be">
                    <label htmlFor="jersey-search">Search jerseys</label>
                    <input id="jersey-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by team or jersey" />
                </div>
                <section className="jersey-grid">
                    {shownJerseys.length === 0 ? (
                        <p className="search-message no-results" role="status">
                            No jerseys found. Try another search.
                        </p>
                    ) : (
                        shownJerseys.map(jerseyItem => (
                            <article className="ss" key={jerseyItem.code}>
                                <img
                                    src={`/img/${jerseyItem.image}`}
                                    alt={`${jerseyItem.code} jersey`}
                                />
                                <p className="yt">{jerseyItem.description}</p>
                                <p className="jersey-price">One jersey: Free</p>
                                <label className="size-choice">
                                    Size
                                    <select
                                        value={sizes[jerseyItem.code] || "S"}
                                        onChange={event =>
                                            changeSize(jerseyItem.code, event.target.value)
                                        }
                                    >
                                        <option>S</option>
                                        <option>M</option>
                                        <option>L</option>
                                        <option>XL</option>
                                        <option>XXL</option>
                                    </select>
                                </label>
                                <button
                                    className="buy-link"
                                    onClick={() => selectJersey(jerseyItem)}
                                >
                                    Buy Now
                                </button>
                            </article>
                        ))
                    )}
                </section>
            </main>
            {jersey && (
                <div className="order-overlay">
                    <section className="order-dialog">
                        <form className="order-form" onSubmit={submitOrder}>
                            <h2>Order {jersey.code} jersey</h2>
                            <p>Only event registrants can order. Enter the same Aadhaar number used for event registration.</p>
                            <label htmlFor="order-name">Full name</label>
                            <input
                                id="order-name"
                                name="full_name"
                                minLength={3}
                                maxLength={120}
                                required
                            />
                            <label htmlFor="order-phone">Mobile number</label>
                            <input id="order-phone" name="phone" type="tel" pattern="[6-9][0-9]{9}" maxLength="10" required />
                            <label htmlFor="order-aadhaar">Aadhaar number</label>
                            <input id="order-aadhaar" name="aadhaar" type="password" inputMode="numeric" pattern="[0-9]{12}" maxLength="12" required />
                            <input type="hidden" name="jersey_code" value={jersey.code} />
                            <input
                                type="hidden"
                                name="size"
                                value={sizes[jersey.code] || "S"}
                            />
                            <p className={error ? "order-message error-message" : "order-message"} role="status">{message}</p>
                            <div className="order-actions">
                                <button className="buy-link" type="submit">Place order</button>
                                <button className="close-order" type="button" onClick={() => setJersey(null)}>Cancel</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
            <Footer />
        </>
    );
}

function AuthPage() {
    const [createAccount, setCreateAccount] = useState(false);
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    async function submitForm(event) {
        event.preventDefault();
        const form = event.target;
        const values = new FormData(form);
        const isNewAccount = createAccount;
        const details = {
            email: values.get("email").trim(),
            password: values.get("password")
        };
        if (isNewAccount) {
            details.full_name = values.get("full_name").trim();
            details.agree = values.get("agree") === "on";
        }

        try {
            const url = isNewAccount ? "/api/accounts" : "/api/login";
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(details)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error);
            setMessage(result.message);
            setError(false);
            if (isNewAccount) {
                setEmail(details.email);
                setCreateAccount(false);
                form.reset();
            } else {
                localStorage.setItem("accountName", result.name);
                window.location.href = "/home.html";
            }
        } catch (requestError) {
            setMessage(requestError.message || "Could not reach the server.");
            setError(true);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-intro">
                <a className="brand" href="/home.html">Cricketers Meet Up</a>
                <p className="small-heading">WELCOME TO THE COMMUNITY</p>
                <h1>Every cricket fan has a story.</h1>
                <p>Sign in or create an account to join the event.</p>
                <a className="back-link" href="/home.html">Back to home</a>
            </section>
            <section className="auth-box">
                <div className="tab-buttons">
                    <button className={createAccount ? "tab-button" : "tab-button active"} onClick={() => { setCreateAccount(false); setMessage(""); }}>Login</button>
                    <button className={createAccount ? "tab-button active" : "tab-button"} onClick={() => { setCreateAccount(true); setMessage(""); }}>Create account</button>
                </div>
                <form id={createAccount ? "register-form" : "login-form"} className="auth-form" onSubmit={submitForm}>
                    <h2>{createAccount ? "Create your account" : "Welcome back"}</h2>
                    {createAccount && (
                        <>
                            <label htmlFor="register-name">Full name</label>
                            <input
                                id="register-name"
                                name="full_name"
                                minLength={3}
                                maxLength={120}
                                required
                            />
                        </>
                    )}
                    <label htmlFor="account-email">Email address</label>
                    <input
                        id="account-email"
                        name="email"
                        type="email"
                        maxLength={254}
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        required
                    />
                    <label htmlFor="account-password">Password</label>
                    <input id="account-password" name="password" type="password" minLength="8" required />
                    {createAccount && <label className="check-row"><input name="agree" type="checkbox" required /> I agree to the terms.</label>}
                    <button className="main-button" type="submit">{createAccount ? "Create account" : "Login"}</button>
                    <p className={error ? "form-message error-message" : "form-message"} role="status">{message}</p>
                </form>
            </section>
        </main>
    );
}

function App() {
    const path = window.location.pathname;
    let page = "home";
    if (path.endsWith("form.html")) page = "form";
    if (path.endsWith("jersey.html")) page = "jersey";
    if (path.endsWith("auth.html")) page = "auth";

    useEffect(() => {
        // Load only the stylesheet used by the current page.
        const cssFiles = {
            home: "home.css",
            form: "form.css",
            jersey: "jersey.css",
            auth: "auth.css"
        };
        const bodyClasses = { home: "bccc", form: "lov", jersey: "full", auth: "" };
        document.body.className = bodyClasses[page];
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = `/${cssFiles[page]}`;
        document.head.appendChild(css);
        return () => css.remove();
    }, [page]);

    if (page === "form") return <RegistrationPage />;
    if (page === "jersey") return <JerseyPage />;
    if (page === "auth") return <AuthPage />;
    return <HomePage />;
}

createRoot(document.getElementById("root")).render(<App />);
