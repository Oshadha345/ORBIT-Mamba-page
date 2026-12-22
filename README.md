# ORBIT-Mamba

[ORBIT-Mamba project page](https://oshadha345.github.io/ORBIT-Mamba-page/). GitHub Pages serves the root of `gh-pg`. No build step or external runtime resources are required.

The eight-section page includes a five-chapter storyboard. The final logo replaces `static/images/logo.svg`. After uploading the MP4, poster and captions to `static/videos/`, change `VIDEO_CONFIG.ready` to `true` in `static/js/media.js`. The site uses GSAP 3.15.1 under the [GSAP standard license](https://gsap.com/standard-license), Space Grotesk, Inter and JetBrains Mono under the SIL Open Font License included in fonts.css. The cropped orbital backdrop is from [NASA ISS064-E-006316](https://images-assets.nasa.gov/image/iss064e006316/iss064e006316~orig.jpg), public domain in the United States.

[Read the paper on arXiv](https://arxiv.org/abs/2612.32018) · [Preprint DOI](https://doi.org/10.48550/arXiv.2612.32018)

## Satellite gallery

The moving header shows 120 observations across 24 locations from [NASA Earth Observatory](https://science.nasa.gov/earth/earth-observatory/world-of-change/) and [NASA GIBS](https://www.earthdata.nasa.gov/data/tools/gibs). The grid stays fixed, and reduced motion starts paused. Select **Explore 24 scenes** for dates and sources. Some scenes use false color. The Nishinoshima views are approximately aligned using map scales. These images illustrate landscape change independently of the benchmarks.

| NASA series | Observations | Imagery |
| --- | --- | --- |
| [Dubai](https://science.nasa.gov/earth/earth-observatory/world-of-change/dubai/) | 2000, 2002, 2004, 2007, 2011 | Terra ASTER · NASA/METI |
| [Lake Powell](https://science.nasa.gov/earth/earth-observatory/world-of-change/lake-powell/) | 1999, 2004, 2011, 2015, 2021 | Landsat · USGS |
| [Rondônia](https://science.nasa.gov/earth/earth-observatory/world-of-change/amazon-deforestation/) | 2000, 2003, 2006, 2009, 2012 | Terra MODIS |
| [Sierra Nevada](https://science.nasa.gov/earth/earth-observatory/world-of-change/sierra-nevada/) | 2011, 2014, 2015, 2017, 2019 | Terra MODIS |
| [Padma River](https://science.nasa.gov/earth/earth-observatory/world-of-change/padma-river/) | 1988, 1994, 2000, 2006, 2016 | Landsat · USGS |
| [Nishinoshima](https://science.nasa.gov/earth/earth-observatory/volcanic-island-in-the-pacific-turns-two-87052/) | [2013-11-06](https://science.nasa.gov/earth/earth-observatory/volcanic-island-in-the-pacific-turns-two-87052/), [2013-12-08](https://science.nasa.gov/earth/earth-observatory/new-island-in-the-ring-of-fire-82607/), [2013-12-24](https://science.nasa.gov/earth/earth-observatory/when-two-become-one-82718/), [2014-07-04](https://science.nasa.gov/earth/earth-observatory/growth-of-nishino-shima-volcanic-island-84024/), [2015-10-11](https://science.nasa.gov/earth/earth-observatory/volcanic-island-in-the-pacific-turns-two-87052/) | Landsat 8 OLI / EO-1 ALI |
| [Columbia Glacier](https://science.nasa.gov/earth/earth-observatory/world-of-change/columbia-glacier/) | 1986, 1996, 2003, 2013, 2020 | Landsat · USGS |
| [Orlando](https://science.nasa.gov/earth/earth-observatory/world-of-change/orlando/) | 1972, 1982, 1990, 2000, 2014 | Landsat · USGS |
| [Glacier National Park](https://science.nasa.gov/earth/earth-observatory/world-of-change/glacier-national-park/) | 1984, 1993, 1998, 2006, 2015 | Landsat · USGS |
| [Mesopotamian marshes](https://science.nasa.gov/earth/earth-observatory/world-of-change/mesopotamia-marshes/) | 2000, 2002, 2004, 2006, 2010 | MODIS |
| [Hobet mine](https://science.nasa.gov/earth/earth-observatory/world-of-change/hobet/) | 1984, 1992, 2000, 2008, 2013 | Landsat · USGS |
| [Wadi As-Sirhan](https://science.nasa.gov/earth/wadi-as-sirhan-agricultural-growth-saudi-arabia/) | 2000-04-12, 2004-04-12, 2009-04-12, 2016-04-12, 2024-04-12 | NASA GIBS · Terra MODIS |
| [Atchafalaya Bay](https://science.nasa.gov/earth/earth-observatory/world-of-change/wax-lake/) | 1984, 1991, 1999, 2007, 2015 | Landsat · USGS |
| [Lake Tahoe](https://science.nasa.gov/earth/earth-observatory/world-of-change/lake-tahoe/) | 2009-08-27, 2009-12-23, 2010-04-18, 2010-06-06, 2010-07-30 | EO-1 ALI |
| [Aral Sea](https://science.nasa.gov/earth/earth-observatory/world-of-change/aral-sea/) | 2000, 2005, 2009, 2014, 2018 | Terra MODIS |
| [Maine](https://science.nasa.gov/earth/earth-observatory/world-of-change/green-seasons-of-maine/) | 2008-04-14, 2008-05-12, 2008-07-15, 2008-10-15, 2008-12-18 | EO-1 ALI |
| [Etosha](https://science.nasa.gov/earth/earth-observatory/world-of-change/etosha/) | 2012-06-05, 2012-06-07, 2012-06-10, 2012-06-13, 2012-06-16 | MODIS |
| [Yellow River delta](https://science.nasa.gov/earth/earth-observatory/world-of-change/yellow-river-delta/) | 1989, 1995, 2004, 2009, 2020 | Landsat · USGS |
| [Cape Cod](https://science.nasa.gov/earth/earth-observatory/world-of-change/cape-cod/) | 1984, 1995, 2007, 2014, 2019 | Landsat · USGS |
| [Athabasca](https://science.nasa.gov/earth/earth-observatory/world-of-change/athabasca-oil-sands/) | 1984, 1992, 1998, 2006, 2015 | Landsat · USGS |
| [Larsen B](https://science.nasa.gov/earth/earth-observatory/world-of-change/larsen-b/) | 2002-01-31, 2002-02-17, 2002-02-23, 2002-03-07, 2002-04-13 | Terra MODIS |
| [Yellowstone](https://science.nasa.gov/earth/earth-observatory/world-of-change/burn-recovery-in-yellowstone/) | 1987, 1988, 1992, 1999, 2005 | Landsat · USGS |
| [Mount St. Helens](https://science.nasa.gov/earth/earth-observatory/world-of-change/mt-st-helens/) | 1979, 1980, 1990, 1998, 2015 | Landsat · USGS |
| [Indus River](https://science.nasa.gov/earth/earth-observatory/world-of-change/indus-river/) | 2009-06, 2009-08, 2009-09, 2010-01, 2010-05 | Landsat · USGS |
