import { Client } from '@/data/clients'

type Props = {
  client: Client
}

/** The case study text, shared by the open card and the standalone page */
export function ProjectArticle({ client }: Props) {
  return (
    <>
      <h1 className="text-large-title font-bold">{client.name}</h1>
      <div>
        {Array(3)
          .fill(null)
          .map((_, i) => (
            <section key={i}>
              <p>
                Lorem ipsum dolor, sit amet consectetur adipisicing elit. Rerum
                officia repellat harum, necessitatibus deserunt perspiciatis est
                magni veniam! Blanditiis recusandae ut error iure neque dolore
                exercitationem magnam optio non accusantium.
              </p>
              <p>
                Lorem ipsum, dolor sit amet consectetur adipisicing elit. Modi
                illo expedita perferendis maxime provident. Alias, illo at, ab
                consectetur deserunt dolor culpa cumque repellat odio harum
                commodi pariatur inventore corrupti.
              </p>
              <p>
                Lorem ipsum dolor, sit amet consectetur adipisicing elit. Eius
                laudantium, deleniti enim necessitatibus rem vel aut nobis
                delectus officia molestias distinctio maiores corrupti
                accusantium atque fugiat nam? Tenetur, earum inventore!
              </p>
              <p>
                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Odio
                minima autem facilis quos est voluptatum animi recusandae
                inventore earum unde, ad dolorem tempora reprehenderit. Tempore
                veniam temporibus doloribus commodi eaque.
              </p>
            </section>
          ))}
      </div>
    </>
  )
}
