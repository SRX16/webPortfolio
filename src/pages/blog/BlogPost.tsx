import { Link, useParams } from "react-router-dom";
import { blogPosts } from "./blogData";

export default function BlogPost() {
  const { slug } = useParams();
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <div className="page sec read">
        <Link className="more" to="/blog">← Back to blog</Link>
        <h1>Post not found</h1>
        <p>The article you are trying to open does not exist.</p>
      </div>
    );
  }

  const paragraphs = post.content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const more = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <article className="page sec read post">
      <Link className="more" to="/blog">← Back to blog</Link>

      <p className="meta post__meta">{post.date} · {post.tags.join(" · ")}</p>
      <h1>{post.title}</h1>
      <p className="lead">{post.excerpt}</p>

      <div className="post__body postCard postCard--static">
        {paragraphs.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      <h2 className="sec__label">More articles</h2>
      <div className="posts">
      {more.map((item) => (
        <Link key={item.slug} to={`/blog/${item.slug}`} className="postCard">
          <p className="postCard__meta">{item.date} · {item.tags.join(" · ")}</p>
          <h3>{item.title}</h3>
        </Link>
      ))}
      </div>
    </article>
  );
}
