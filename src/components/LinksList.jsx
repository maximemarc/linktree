import LinkButton from './LinkButton';

/**
 * Composant LinksList
 * Liste de tous les liens sociaux
 */
const LinksList = ({ links }) => {
  return (
    <div className="space-y-4">
      {links.map((link, index) => (
        <LinkButton
          key={index}
          title={link.title}
          url={link.url}
          icon={link.icon}
          className={link.className}
          index={index}
        />
      ))}
    </div>
  );
};

export default LinksList;
