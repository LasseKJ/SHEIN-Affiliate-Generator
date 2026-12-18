import { NextResponse } from "next/server";

import {
  getSquishy2Selections
} from "../../../lib/googleSheets";

import {
  getTemplateById
} from "../../../lib/googleSheetsClothing";

import {
  createPromptSet,
  createCoverPrompt
} from "../../../lib/promptTemplate";

export const dynamic =
  "force-dynamic";

export const runtime =
  "nodejs";

const ALLOWED_VIDEO_COUNTS = [
  1,
  2,
  4,
  7,
  8,
  16,
  32
];

export async function POST(
  request
) {
  try {
    const body =
      await request.json();

    const videoCount =
      Number(
        body?.videoCount || 1
      );

    if (
      !ALLOWED_VIDEO_COUNTS.includes(
        videoCount
      )
    ) {
      throw new Error(
        "Antallet af videoer skal være 1, 2, 4, 7 (Week), 8, 16 eller 32."
      );
    }

    const totalProducts =
      videoCount * 9;

    console.log(
      `Selecting ${totalProducts} Squishy products for ${videoCount} videos...`
    );

    const [coverTemplate, imageTemplate] = await Promise.all([
      getTemplateById("T003"),
      getTemplateById("T004")
    ]);

    const templates = {
      image: imageTemplate.imageUrl,
      cover: coverTemplate.imageUrl,
      imageTemplateName: "T004",
      coverTemplateName: "T003",
      includeNewUserSlides: true
    };

    const selections = await getSquishy2Selections(videoCount);
    const videos = [];

    for (
      let videoIndex = 0;
      videoIndex <
      videoCount;
      videoIndex++
    ) {
      const { subcat, videoProducts } = selections[videoIndex];

      if (!videoProducts || videoProducts.length !== 9) {
        throw new Error("Der blev ikke valgt præcis 9 produkter til videoen.");
      }

      const prompts =
        createPromptSet(
          videoProducts
        );

      const coverPrompt =
        createCoverPrompt(subcat);

      const groups = [
        videoProducts.slice(
          0,
          3
        ),

        videoProducts.slice(
          3,
          6
        ),

        videoProducts.slice(
          6,
          9
        )
      ];

      videos.push({
        subcat,
        videoNumber:
          videoIndex + 1,

        prompts: [
          prompts[0],
          prompts[1],
          prompts[2],
          coverPrompt
        ],

        coverPrompt,

        groups:
          groups.map(
            (
              group,
              groupIndex
            ) => ({
              number:
                groupIndex + 1,

              prompt:
                prompts[
                  groupIndex
                ],

              products:
                group.map(
                  (
                    product
                  ) => ({
                    id:
                      product[
                        "Product ID"
                      ],

                    name:
                      product[
                        "Product Name"
                      ],

                    code:
                      product[
                        "Product Code"
                      ],

                    price:
                      product[
                        "Price"
                      ],

                    currency:
                      product[
                        "Currency"
                      ],

                    imageUrl:
                      product[
                        "Product Image URL"
                      ]
                  })
                )
            })
          )
      });
    }

    return NextResponse.json({
      success: true,

      videoCount,

      totalProducts,

      totalPrompts:
        videoCount * 4,

      templates,

      videos
    });

  } catch (error) {
    console.error(
      "Generate error:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error?.message ||
          "Kunne ikke generere Squishy videoer."
      },
      {
        status: 500
      }
    );
  }
}
