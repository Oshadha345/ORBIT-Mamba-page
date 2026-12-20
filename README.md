# ORBIT-Mamba

[ORBIT-Mamba project page](https://oshadha345.github.io/ORBIT-Mamba-page/). GitHub Pages serves the root of `gh-pg`. No build step or external runtime resources are required.

The eight-section page includes a five-chapter storyboard. The final logo replaces `static/images/logo.svg`. After uploading the MP4, poster and captions to `static/videos/`, change `VIDEO_CONFIG.ready` to `true` in `static/js/media.js`. The site uses GSAP 3.15.1 under the [GSAP standard license](https://gsap.com/standard-license), Space Grotesk, Inter and JetBrains Mono under the SIL Open Font License included in fonts.css. The cropped orbital backdrop is from [NASA ISS064-E-006316](https://images-assets.nasa.gov/image/iss064e006316/iss064e006316~orig.jpg), public domain in the United States.

## Satellite gallery

The header uses 75 cropped satellite observations from [NASA Earth Observatory’s World of Change](https://science.nasa.gov/earth/earth-observatory/world-of-change/). Each of the 15 locations has its own five dates. Some instruments use false color. These scenes illustrate landscape change independently of the model evaluation.

The grid stays fixed. Staggered crossfades start every 950 ms in the top row and every 1.9 seconds in the other two rows on desktop. Use the pause control to hold the view. **Explore 15 scenes** opens a timeline with the dates and links to the original NASA records. Reduced motion and data saving start paused.

| NASA Earth Observatory series | Observations | Imagery |
| --- | --- | --- |
| [Dubai](https://science.nasa.gov/earth/earth-observatory/world-of-change/dubai/) | 2000, 2002, 2004, 2007, 2011 | Terra ASTER · NASA/METI |
| [Lake Powell](https://science.nasa.gov/earth/earth-observatory/world-of-change/lake-powell/) | 1999, 2004, 2011, 2015, 2021 | Landsat · USGS |
| [Rondônia](https://science.nasa.gov/earth/earth-observatory/world-of-change/amazon-deforestation/) | 2000, 2003, 2006, 2009, 2012 | Terra MODIS |
| [Padma River](https://science.nasa.gov/earth/earth-observatory/world-of-change/padma-river/) | 1988, 1994, 2000, 2006, 2016 | Landsat · USGS |
| [Yellow River delta](https://science.nasa.gov/earth/earth-observatory/world-of-change/yellow-river-delta/) | 1989, 1995, 2004, 2009, 2020 | Landsat · USGS |
| [Atchafalaya Bay](https://science.nasa.gov/earth/earth-observatory/world-of-change/wax-lake/) | 1984, 1991, 1999, 2007, 2015 | Landsat · USGS |
| [Glacier National Park](https://science.nasa.gov/earth/earth-observatory/world-of-change/glacier-national-park/) | 1984, 1993, 1998, 2006, 2015 | Landsat · USGS |
| [Athabasca](https://science.nasa.gov/earth/earth-observatory/world-of-change/athabasca-oil-sands/) | 1984, 1992, 1998, 2006, 2015 | Landsat · USGS |
| [Mesopotamian marshes](https://science.nasa.gov/earth/earth-observatory/world-of-change/mesopotamia-marshes/) | 2000, 2002, 2004, 2006, 2010 | MODIS |
| [Cape Cod](https://science.nasa.gov/earth/earth-observatory/world-of-change/cape-cod/) | 1984, 1995, 2007, 2014, 2019 | Landsat · USGS |
| [Columbia Glacier](https://science.nasa.gov/earth/earth-observatory/world-of-change/columbia-glacier/) | 1986, 1996, 2003, 2013, 2020 | Landsat · USGS |
| [Aral Sea](https://science.nasa.gov/earth/earth-observatory/world-of-change/aral-sea/) | 2000, 2005, 2009, 2014, 2018 | Terra MODIS |
| [Yellowstone](https://science.nasa.gov/earth/earth-observatory/world-of-change/burn-recovery-in-yellowstone/) | 1987, 1988, 1992, 1999, 2005 | Landsat · USGS |
| [Indus River](https://science.nasa.gov/earth/earth-observatory/world-of-change/indus-river/) | 2009-06, 2009-08, 2009-09, 2010-01, 2010-05 | Landsat · USGS |
| [Mount St. Helens](https://science.nasa.gov/earth/earth-observatory/world-of-change/mt-st-helens/) | 1979, 1980, 1990, 1998, 2015 | Landsat · USGS |
