export function ProjectAwards({ awards, compact = false }) {
  return (
    <div className="project-awards">
      <p>{awards.event} <strong>企業賞受賞</strong></p>
      <ul className="list-tags">{awards.names.map(name => <li key={name}>{name}</li>)}</ul>
      {!compact && awards.photos && (
        <div className="list-photo-pair">
          {awards.photos.map(photo => (
            <figure key={photo.src}>
              <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 760px) 84vw, 420px" width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductScreenshot({ image }) {
  return (
    <figure className="product-screenshot">
      <a href={image.src} target="_blank" rel="noreferrer" aria-label={image.alt + ' 別タブで拡大'}>
        <img src={image.src} srcSet={image.srcSet} sizes="(max-width: 760px) 88vw, 850px" alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
        <span>拡大する <span aria-hidden="true">↗</span></span>
      </a>
      <figcaption>{image.caption}</figcaption>
    </figure>
  );
}

export function ProjectFacts({ facts }) {
  return (
    <dl className="project-facts">
      {facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
    </dl>
  );
}

export default function ProjectDetails({ project }) {
  const { caseStudy, images } = project;

  return (
    <>
      <p className="list-meta">{project.category} / {project.year}</p>
      <h2 id="dialog-title">{project.title}</h2>
      <p className="project-concept">{caseStudy.headline}</p>
      <p>{project.overview}</p>
      {project.awards && <ProjectAwards awards={project.awards} />}
      <ProjectFacts facts={caseStudy.facts} />
      <ul className="list-tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      <a href={project.url} target="_blank" rel="noreferrer">アプリを使ってみる <span aria-hidden="true">↗</span></a>
      <ProductScreenshot image={images[0]} />
      {caseStudy.sections.map((section, index) => (
        <div className="dialog-section" key={section.label}>
          <h3>{section.title}</h3>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {index === 1 && <ProductScreenshot image={images[1]} />}
        </div>
      ))}
      <div className="dialog-section">
        <p>教職で培った視点を、<br />学習サービスの設計と改善に</p>
        <a href={project.url} target="_blank" rel="noreferrer">アプリを使ってみる <span aria-hidden="true">↗</span></a>
      </div>
    </>
  );
}
