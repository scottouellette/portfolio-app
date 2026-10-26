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
          <title>{`${restData.title.rendered} scott`}</title>
          <ProjectsPreview>
            <section className="home-content">
              <article id={`post-${restData.id}`}>
                {restData.title.rendered && <h1>{restData.title.rendered}</h1>}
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
