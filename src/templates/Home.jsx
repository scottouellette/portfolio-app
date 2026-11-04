import { useState, useEffect } from "react";
import Loading from "../components/Loading";
import ProjectsPreview from "../components/projects/ProjectsPreview";
import { restBase } from "../config/api";

const Home = () => {
  const restPath = restBase + "pages/11";
  const [restData, setData] = useState([]);
  const [isLoaded, setLoadStatus] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(restPath);
      if (response.ok) {
        const data = await response.json();
        setData(data);
        setLoadStatus(true);
      } else {
        setLoadStatus(false);
      }
    };
    fetchData();
  }, [restPath]);

  return (
    <>
      {isLoaded ? (
        <>
          <title>scott.</title>
          <ProjectsPreview
            contact={
              <section
                className="contact-section"
                aria-labelledby="contact-title"
              >
                <h2 id="contact-title">Contact</h2>
                <ul className="contact-links">
                  <li>
                    <a href="mailto:scottouellette5@gmail.com">
                      <span>scottouellette5@gmail.com</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        focusable="false"
                      >
                        <path d="M3 5.5h18v13H3z" />
                        <path d="m3.5 6 8.5 7 8.5-7" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/scottalanouellette/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>LinkedIn</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        focusable="false"
                      >
                        <path d="M5 8.5V19M5 5.5v.1M10 19v-5.3c0-2 1.1-3.2 2.8-3.2s2.7 1.2 2.7 3.2V19M10 10.7V19M3 3h18v18H3z" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/scottouellette"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>GitHub</span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        focusable="false"
                      >
                        <path d="M9 19c-4.2 1.3-4.2-2.1-5.9-2.5M15 21v-3.3c0-1 .1-1.6-.5-2.2 3.3-.4 6.8-1.6 6.8-7.3a5.7 5.7 0 0 0-1.5-3.9 5.3 5.3 0 0 0-.1-3.9S18.5 0 15 2.4a13.6 13.6 0 0 0-7 0C4.5 0 3.3.4 3.3.4a5.3 5.3 0 0 0-.1 3.9 5.7 5.7 0 0 0-1.5 3.9c0 5.7 3.5 6.9 6.8 7.3-.6.5-.6 1.2-.5 2.2V21" />
                      </svg>
                    </a>
                  </li>
                </ul>
              </section>
            }
          >
            <section className="home-content">
              <article id={`post-${restData.id}`}>
                <div
                  className="entry-content"
                  dangerouslySetInnerHTML={{
                    __html: restData.content.rendered,
                  }}
                ></div>
              </article>
            </section>
          </ProjectsPreview>
        </>
      ) : (
        <Loading />
      )}
    </>
  );
};

export default Home;
