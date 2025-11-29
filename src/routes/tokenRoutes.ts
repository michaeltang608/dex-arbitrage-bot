import { Router } from "express";
import { TokenController } from "../controllers/tokenController";

const router = Router();
const tokenController = new TokenController();

router.get(
  "/tokenInfo/:address",
  tokenController.getTokenInfo.bind(tokenController)
);

router.get("/hello", tokenController.helloBot.bind(tokenController));

router.get(
  "/poolAddress",
  tokenController.getPoolAddress.bind(tokenController)
);

router.get("/tokenPrice", tokenController.getTokenPrice.bind(tokenController));

router.get(
  "/quoteExactOutputSingle",
  tokenController.quoteExactOutputSingle.bind(tokenController)
);

router.get(
  "/quoteExactInputSingle",
  tokenController.quoteExactInputSingle.bind(tokenController)
);

router.get(
  "/tokenPriceByPath",
  tokenController.getTokenPriceByPath.bind(tokenController)
);
router.get(
  "/balance/:address",
  tokenController.getTokenBalance.bind(tokenController)
);

export default router;
