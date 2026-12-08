import React from "react";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";

import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";

import Typography from "@mui/material/Typography";
import { useParams, useHistory } from "react-router-dom";
import regions from "../../regions";

const mediaSx = {
  height: 400,
  "&:hover": {
    filter:
      "brightness( 100% ) contrast( 100% ) saturate( 200% ) blur( 0px ) hue-rotate( 197deg )",
  },
};

export default function MediaCard({ region, regionSummary }) {
  const history = useHistory();
  const { language } = useParams();

  const regionInfo = regions[region];
  const imgPath = `/cioos-${region}-${language}.png`;

  return (
    <Card
      sx={{ maxWidth: 345 }}
      onClick={() => history.push(`/${language}/${region}`)}
      style={{ minHeight: "500px", minWidth: "400px" }}
    >
      <CardActionArea>
        <CardMedia
          sx={mediaSx}
          image={`${process.env.PUBLIC_URL}/map-${region}.jpg`}
          title={regionInfo.title[language]}
        />
        <CardContent>
          <div>
            <img
              src={process.env.PUBLIC_URL + imgPath}
              alt={region}
              style={{ margin: "10px", maxWidth: "300px", maxHeight: "80px" }}
            />
          </div>

          <Typography variant="body2" color="textSecondary" component="p">
            {regionSummary}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
