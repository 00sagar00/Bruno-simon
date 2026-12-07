/**
 * Projects shown in the projects section (one board group per project)
 *
 * - name / description / tech / role: printed on the floor and on the generated slides
 * - link: opened when the car drives on the "OPEN" area
 * - images: optional screenshots (put them in static/projects/<folder>/ and use './projects/<folder>/<file>')
 *   When empty, three slides are generated from the texts above
 * - color: accent color of the generated slides
 */
const projects = [
    {
        name: 'Mock Interview Simulation Using AI',
        shortName: 'AI Mock Interview',
        description: 'Speech powered interview simulation model.',
        role: 'Developer',
        tech: ['Python', 'AI', 'Speech'],
        link: 'https://github.com/00sagar00/APMI',
        images: [],
        color: '#5b4bdb'
    },
    {
        name: 'Product Video Generator',
        shortName: 'Product Video Generator',
        description: 'Designed an end-to-end pipeline for extracting product information from Amazon URLs and building a product knowledge base.',
        role: 'Developer',
        tech: ['Python', 'Pipeline'],
        link: 'https://github.com/00sagar00/A_Product_Experimental',
        images: [],
        color: '#e0533d'
    },
    {
        name: 'Spam Email Detection System',
        shortName: 'Spam Email Detection',
        description: 'A machine learning model with Gmail integration that classifies incoming emails as spam or not.',
        role: 'Developer',
        tech: ['Python', 'JavaScript', 'HTML-CSS', 'Machine Learning'],
        link: 'https://github.com/00sagar00/SEDS',
        images: [],
        color: '#1f9d74'
    },
    {
        name: 'Khosto',
        shortName: 'Khosto',
        description: 'A modern React / TypeScript shopping application with reusable components and context-based state management.',
        role: 'Developer',
        tech: ['React', 'TypeScript'],
        link: 'https://github.com/00sagar00/Khosto',
        images: [],
        color: '#2f7ae5'
    }
]

export default projects
