import { useState, useEffect } from "react";
import Loading from "../utilities/Loading";
import { restBase } from "../utilities/Utilities";
import ProjectsPreview from "../utilities/ProjectsPreview";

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
                      scottouellette5@gmail.com
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/scottalanouellette/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/scottouellette"
                      target="_blank"
                      rel="noreferrer"
                    >
                      GitHub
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
